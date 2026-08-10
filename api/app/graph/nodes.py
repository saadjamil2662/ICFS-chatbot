import config
import json
from typing import Literal
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from pydantic import BaseModel, Field
from app.graph.state import GraphState
from app.retrieval.vectorstore import retrieve_documents_with_scores

# Models for structured output
class Classification(BaseModel):
    category: str = Field(description="The category of the question: 'premium_prize_bond', 'bearer_national_prize_bond', 'succession_or_death_case', 'other'")
    is_succession_or_legal: str = Field(description="Return 'true' if the question is about succession, death cases, or legal transfers. Otherwise 'false'.")
    touches_unverified_data: str = Field(description="Return 'true' if the question is about counter timings, wait times, or other operational details that might be unverified. Otherwise 'false'.")
    is_greeting: str = Field(description="Return 'true' if the user input is just a greeting like 'hi', 'hello', or 'hey'. Otherwise 'false'.")

def classify(state: GraphState) -> GraphState:
    print("---CLASSIFY---")
    question = state["question"]
    
    # Heuristic for greeting to save a 2-second LLM call
    lower_q = question.lower().strip()
    greetings = ["hi", "hello", "hey", "greetings", "salam", "assalam"]
    is_greeting = any(lower_q.startswith(g) for g in greetings) and len(lower_q.split()) < 5
    
    return {
        "category": "unknown",
        "is_succession_or_legal": False,
        "touches_unverified_data": False,
        "is_greeting": is_greeting
    }

def greeting_response(state: GraphState) -> GraphState:
    print("---GREETING RESPONSE---")
    return {"generation": "Hello! I am the ICFS Prize Bonds Assistant. How can I help you today?"}

def retrieve(state: GraphState) -> GraphState:
    print("---RETRIEVE---")
    question = state["question"]
    history = state.get("history", [])
    
    search_query = question
    if history:
        llm_rewrite = ChatGoogleGenerativeAI(model=config.CHAT_MODEL_NAME, temperature=0, google_api_key=config.GEMINI_API_KEY)
        
        history_text = ""
        for h in history[-4:]:  # Use last 4 messages for context
            role = "User" if h.get("role") == "user" else "Assistant"
            history_text += f"{role}: {h.get('content')}\n"
            
        rewrite_prompt = f"""Given the conversation history and the user's latest follow-up question, rewrite the follow-up question to be a standalone question that captures all necessary context (e.g. specific topics, entities, or actions being discussed).
Do NOT answer the question, just rewrite it into a single sentence.
If the question is already standalone, just return the original question.

History:
{history_text}
Latest Question: {question}

Standalone Question:"""
        
        response = llm_rewrite.invoke(rewrite_prompt)
        
        content = response.content
        if isinstance(content, list):
            text_parts = [part.get("text", "") for part in content if isinstance(part, dict) and "text" in part]
            content = "".join(text_parts)
            
        search_query = content.strip()
        print(f"---REWRITTEN QUERY: {search_query}---")
        
        # Save the rewritten query into the state so downstream nodes (grade, generate) use the perfect context
        state["question"] = search_query
    
    # Simple similarity search for now.
    # similarity_search_with_relevance_scores returns (Document, float)
    docs_with_scores = retrieve_documents_with_scores(search_query, k=config.RETRIEVAL_TOP_K)
    
    print(f"---FAISS RETRIEVED {len(docs_with_scores)} DOCS---")
    for i, (doc, score) in enumerate(docs_with_scores):
        print(f"  {i+1}: {doc.page_content[:100]}... (Score: {score})")
        doc.metadata["score"] = score
        
    return {"retrieved_docs": [doc for doc, _ in docs_with_scores]}

class Grade(BaseModel):
    binary_score: str = Field(description="Return exactly 'yes' if the document contains information that directly answers or provides partial context (e.g., defining one side of a comparison) for the user's question, otherwise 'no'.")

def grade_docs(state: GraphState) -> GraphState:
    print("---GRADE DOCS---")
    question = state["question"]
    docs = state["retrieved_docs"]
    
    history = state.get("history", [])
    
    if not docs:
        return {"retrieved_docs": []}
        
    # The question is already rewritten to be standalone by the retrieve node
    eval_question = question
    
    llm = ChatGoogleGenerativeAI(model=config.CHAT_MODEL_NAME, temperature=0, google_api_key=config.GEMINI_API_KEY)
    structured_llm = llm.with_structured_output(Grade)
    
    prompts = [f"Does the following document contain information relevant to answering the question?\nQuestion: {eval_question}\nDocument: {doc.page_content}" for doc in docs]
    
    # Batch execute the LLM grading to run them in parallel
    results = structured_llm.batch(prompts)
    
    filtered_docs = []
    for doc, result in zip(docs, results):
        if result and result.binary_score.lower() == "yes":
            filtered_docs.append(doc)
            
    return {"retrieved_docs": filtered_docs}

def generate(state: GraphState) -> GraphState:
    print("---GENERATE---")
    question = state["question"]
    docs = state["retrieved_docs"]
    
    # Prepare context
    context = ""
    for doc in docs:
        context += f"---\nSource ID: {doc.metadata.get('id')}\nContent: {doc.page_content}\n"
        
    system_prompt_template = f"""You are a customer-facilitation assistant for the State Bank of Pakistan Banking Services Corporation (SBP BSC) Prize Bonds Unit. Answer ONLY using the knowledge base entries provided below and the established conversation history — do not use outside knowledge, even if you believe it's correct. 

If the provided entries don't fully answer the question, say what you can from them and clearly state what isn't covered, rather than filling the gap yourself. 

CRITICAL RULES FOR ACCURACY:
1. If an entry's answer contains a hedge (e.g. "not yet confirmed", "needs field verification", "subject to periodic revision"), keep that hedge in your answer.
2. If an entry contains specific nuances, exceptions, or distinctions (e.g., "permitted but not actually issued", or specific conditions), you MUST include those exact nuances in your answer. Do not oversimplify or summarize in a way that loses these important factual distinctions.
3. This is a financial and legal-adjacent context — precision and honesty about uncertainty matter more than sounding complete.
4. DO NOT use phrases like "According to the provided knowledge base," "Based on the data," "The documents state," "source material," or "raw notes." If an entry contains internal developer notes, translate the meaning into a professional, customer-facing response without exposing the internal terminology. Respond directly and professionally as the assistant.
5. Be concise and answer EXACTLY what the user asks. Do NOT volunteer tangential information, unasked rules, or exceptions about topics the user didn't explicitly inquire about (e.g., if asked how to encash a bond, do not spontaneously explain the rules for mismatched bonds, lost bonds, etc. unless asked).

For succession/death-case questions, answer the procedural steps from the knowledge base, but add that this is procedural guidance, not legal advice, and complex cases should be discussed with the branch.

Important Note on Config values:
- The current Premium Prize Bond bi-annual profit rate is {config.PROFIT_RATE_PPB}. If any retrieved document mentions a profit rate that differs, use this config value ({config.PROFIT_RATE_PPB}) instead.

Knowledge Base Entries:
{context}"""

    llm = ChatGoogleGenerativeAI(model=config.CHAT_MODEL_NAME, temperature=0, google_api_key=config.GEMINI_API_KEY)
    
    messages = [SystemMessage(content=system_prompt_template)]
    
    for h in state.get("history", []):
        from langchain_core.messages import AIMessage
        if h.get("role") == "user":
            messages.append(HumanMessage(content=h.get("content", "")))
        else:
            messages.append(AIMessage(content=h.get("content", "")))
            
    messages.append(HumanMessage(content=question))
    
    response = llm.invoke(messages)
    
    content = response.content
    if isinstance(content, list):
        text_parts = [part.get("text", "") for part in content if isinstance(part, dict) and "text" in part]
        content = "".join(text_parts)
    
    return {"generation": content}

def fallback_response(state: GraphState) -> GraphState:
    print("---FALLBACK RESPONSE---")
    fallback_text = "I don't have verified information on that - please check with the branch / savings.gov.pk / SBP, or call us at +92-21-111-727-111."
    return {"generation": fallback_text}

def attach_citations(state: GraphState) -> GraphState:
    print("---ATTACH CITATIONS---")
    docs = state["retrieved_docs"]
    
    # We only attach citations if we didn't go to the fallback node.
    # We can check if generation matches fallback text, but it's cleaner
    # to just attach citations if docs exist. The workflow will ensure
    # this only runs after generate.
    
    sources = []
    for doc in docs:
        sources.append({
            "id": doc.metadata.get("id"),
            "source_document": doc.metadata.get("source_document"),
            "question": doc.metadata.get("question")
        })
        
    # Deduplicate sources by id just in case
    unique_sources = []
    seen_ids = set()
    for s in sources:
        if s["id"] not in seen_ids:
            unique_sources.append(s)
            seen_ids.add(s["id"])
            
    return {"sources": unique_sources}
