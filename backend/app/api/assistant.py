from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from backend.app.services.ai.router import ask_ai

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    provider: str = "ollama"


class ChatResponse(BaseModel):
    question: str
    answer: str
    provider: str


@router.post("/assistant/chat", response_model=ChatResponse)
def chat(request: ChatRequest):

    try:
        answer = ask_ai(
            request.message,
            request.provider
        )

        return ChatResponse(
            question=request.message,
            answer=answer,
            provider=request.provider
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"AI provider error: {str(e)}"
        )
