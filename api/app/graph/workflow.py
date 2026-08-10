from langgraph.graph import END, StateGraph
from app.graph.state import GraphState
from app.graph.nodes import (
    classify, 
    retrieve, 
    grade_docs, 
    generate, 
    fallback_response,
    greeting_response,
    attach_citations
)

def route_after_classification(state: GraphState) -> str:
    if state.get("is_greeting"):
        return "greeting"
    return "retrieve"

def should_generate(state: GraphState) -> str:
    """
    Determines whether to generate an answer or use the fallback response.
    """
    print("---DECIDE TO GENERATE---")
    retrieved_docs = state["retrieved_docs"]
    
    if len(retrieved_docs) > 0:
        print("---DECISION: GENERATE---")
        return "generate"
    else:
        print("---DECISION: FALLBACK---")
        return "fallback"

def create_workflow() -> StateGraph:
    workflow = StateGraph(GraphState)

    # Define the nodes
    workflow.add_node("classify", classify)
    workflow.add_node("greeting_response", greeting_response)
    workflow.add_node("retrieve", retrieve)
    workflow.add_node("grade_docs", grade_docs)
    workflow.add_node("generate", generate)
    workflow.add_node("fallback_response", fallback_response)
    workflow.add_node("attach_citations", attach_citations)

    # Build graph
    workflow.set_entry_point("classify")
    
    # After classification, check if it's just a greeting
    workflow.add_conditional_edges(
        "classify",
        route_after_classification,
        {
            "greeting": "greeting_response",
            "retrieve": "retrieve"
        }
    )
    
    workflow.add_edge("retrieve", "generate")
    workflow.add_edge("generate", "attach_citations")

    
    # Fallback and greeting go straight to end
    workflow.add_edge("fallback_response", END)
    workflow.add_edge("greeting_response", END)

    # Compile
    app = workflow.compile()
    
    return app
