from langgraph.graph import END, StateGraph

from app.graph.nodes import (
    attach_citations,
    classify,
    fallback_response,
    generate,
    grade_docs,
    greeting_response,
    retrieve,
)
from app.graph.state import GraphState


def route_after_classification(state: GraphState) -> str:
    return "greeting_response" if state["is_greeting"] else "retrieve"


def route_after_grading(state: GraphState) -> str:
    return "generate" if state["retrieved_docs"] else "fallback_response"


def create_workflow():
    workflow = StateGraph(GraphState)
    workflow.add_node("classify", classify)
    workflow.add_node("greeting_response", greeting_response)
    workflow.add_node("retrieve", retrieve)
    workflow.add_node("grade_docs", grade_docs)
    workflow.add_node("fallback_response", fallback_response)
    workflow.add_node("generate", generate)
    workflow.add_node("attach_citations", attach_citations)

    workflow.set_entry_point("classify")
    workflow.add_conditional_edges(
        "classify", route_after_classification, ["greeting_response", "retrieve"]
    )
    workflow.add_edge("retrieve", "grade_docs")
    workflow.add_conditional_edges(
        "grade_docs", route_after_grading, ["generate", "fallback_response"]
    )
    workflow.add_edge("generate", "attach_citations")
    workflow.add_edge("attach_citations", END)
    workflow.add_edge("fallback_response", END)
    workflow.add_edge("greeting_response", END)

    return workflow.compile()
