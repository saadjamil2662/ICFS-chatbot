from typing import TypedDict, List, Dict, NotRequired
from langchain_core.documents import Document

class GraphState(TypedDict):
    """
    Represents the state of our graph.

    Attributes:
        question: question from the user
        history: conversation history
        answer_language: language requested for a follow-up answer, if any
        needs_question: whether a language request needs a prize bond question
        category: category classified by the LLM
        is_succession_or_legal: boolean indicating if it's a succession/legal question
        touches_unverified_data: boolean indicating if it touches unverified topics
        retrieved_docs: list of retrieved documents from Chroma
        generation: LLM generation
        sources: list of source citations used
    """
    question: str
    history: List[dict]
    answer_language: NotRequired[str | None]
    needs_question: NotRequired[bool]
    category: str
    is_succession_or_legal: bool
    touches_unverified_data: bool
    is_greeting: bool
    retrieved_docs: List[Document]
    generation: str
    sources: List[Dict[str, str]]
