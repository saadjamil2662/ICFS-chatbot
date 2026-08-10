from typing import TypedDict, List, Dict, Any
from langchain_core.documents import Document

class GraphState(TypedDict):
    """
    Represents the state of our graph.

    Attributes:
        question: question from the user
        history: conversation history
        category: category classified by the LLM
        is_succession_or_legal: boolean indicating if it's a succession/legal question
        touches_unverified_data: boolean indicating if it touches unverified topics
        retrieved_docs: list of retrieved documents from Chroma
        generation: LLM generation
        sources: list of source citations used
    """
    question: str
    history: List[dict]
    category: str
    is_succession_or_legal: bool
    touches_unverified_data: bool
    is_greeting: bool
    retrieved_docs: List[Document]
    generation: str
    sources: List[Dict[str, str]]
