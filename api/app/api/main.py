import sys
import os

# Add parent directory to sys.path to allow imports from config and app.*
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

import config
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from app.graph.workflow import create_workflow

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="ICFS Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for the prototype
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the workflow
workflow_app = create_workflow()

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[Message]] = []

class ChatResponse(BaseModel):
    answer: str
    sources: List[str]
    unverified_flag: bool

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    print("---RECEIVED REQUEST---")
    print(f"MESSAGE: {request.message}")
    print(f"HISTORY: {request.history}")
    
    initial_state = {
        "question": request.message,
        "history": [{"role": m.role, "content": m.content} for m in request.history]
    }
    try:
        final_state = workflow_app.invoke(initial_state)
        
        answer = final_state.get("generation", "Error generating response.")
        sources = final_state.get("sources", [])
        
        unverified_flag = False
        if sources:
            for doc in final_state.get("retrieved_docs", []):
                if str(doc.metadata.get("verified", "")).lower() in ["false", "partial"]:
                    unverified_flag = True
                if str(doc.metadata.get("needs_field_verification", "")).lower() == "true":
                    unverified_flag = True
                    
        # Format sources as strings for frontend compatibility
        formatted_sources = []
        for s in sources:
            doc_name = s.get("source_document") or "Unknown"
            if doc_name not in formatted_sources:
                formatted_sources.append(doc_name)

        return ChatResponse(
            answer=answer,
            sources=[],  # Disabled per user request
            unverified_flag=unverified_flag
        )
    except Exception as e:
        import traceback
        error_msg = f"Backend Crash: {str(e)}\n{traceback.format_exc()}"
        print(error_msg)
        return ChatResponse(
            answer=error_msg,
            sources=[],
            unverified_flag=False
        )

# Mount the static directory to serve the frontend
static_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "ui", "static")
os.makedirs(static_dir, exist_ok=True)
app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")
