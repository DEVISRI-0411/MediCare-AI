
import logging

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.security import get_current_patient_id
from app.services.gemini_service import generate_health_answer


# Configure logger
logger = logging.getLogger(__name__)


# Create router
router = APIRouter(
    prefix="/health-assistant",
    tags=["AI Health Assistant"]
)


# Request schema
class HealthQuestion(BaseModel):
    question: str = Field(
        ...,
        min_length=3,
        max_length=2000
    )


# Response schema
class HealthAnswer(BaseModel):
    question: str
    answer: str


# Ask AI Health Assistant
@router.post("/ask", response_model=HealthAnswer)
def ask_health_assistant(
    request: HealthQuestion,
    current_patient_id=Depends(get_current_patient_id)
):
    try:
        answer = generate_health_answer(request.question)

        return HealthAnswer(
            question=request.question,
            answer=answer
        )

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception:
        logger.exception(
            "AI Health Assistant failed to generate an answer"
        )

        raise HTTPException(
            status_code=503,
            detail="AI Health Assistant is temporarily unavailable. Please try again later."
        )
