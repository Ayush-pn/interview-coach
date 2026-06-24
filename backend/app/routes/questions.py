from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.routes.auth import get_current_user
from app.services.ai import AIService
from typing import List, Optional

router = APIRouter(prefix="/questions", tags=["Questions"])

class QuestionGenRequest(BaseModel):
    role: str
    difficulty: str
    count: Optional[int] = 3

@router.post("/generate")
def generate_practice_questions(
    req: QuestionGenRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    model = current_user.preferred_model or "llama3.1"
    
    # 1. Generate questions
    questions = AIService.generate_questions(
        role=req.role,
        category="Technical", # Default to Technical for mock practice
        difficulty=req.difficulty,
        count=req.count,
        model=model
    )
    
    # 2. Generate sample answers & followups
    results = AIService.generate_sample_answers(
        role=req.role,
        difficulty=req.difficulty,
        questions=questions,
        model=model
    )
    
    return results
