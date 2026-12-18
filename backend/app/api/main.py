import logging
from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, StringConstraints

from app.graph.workflow import create_workflow

app = FastAPI(title="ICFS Chatbot API")
logger = logging.getLogger(__name__)
workflow_app = create_workflow()

ChatText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=8000)]


class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: ChatText


class ChatRequest(BaseModel):
    message: ChatText
    history: list[Message] = Field(default_factory=list, max_length=6)


class ChatResponse(BaseModel):
    answer: str
    sources: list[str]
    unverified_flag: bool


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    try:
        result = workflow_app.invoke({
            "question": request.message,
            "history": [message.model_dump() for message in request.history],
        })
        answer = result["generation"]
        sources = list(dict.fromkeys(
            source["source_document"]
            for source in result.get("sources", [])
            if source.get("source_document")
        ))
        unverified = bool(sources) and any(
            str(doc.metadata.get("verified", "")).lower() in {"false", "partial"}
            or str(doc.metadata.get("needs_field_verification", "")).lower() == "true"
            or str(doc.metadata.get("needs_periodic_recheck", "")).lower() == "true"
            for doc in result.get("retrieved_docs", [])
        )
        return ChatResponse(answer=answer, sources=sources, unverified_flag=unverified)
    except Exception as exc:
        logger.error("Chat generation failed (%s)", type(exc).__name__)
        raise HTTPException(status_code=503, detail="The assistant is temporarily unavailable.") from None
