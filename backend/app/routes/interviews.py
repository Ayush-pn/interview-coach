import json
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from app.database.session import get_db
from app.models.user import User
from app.models.interview import Interview
from app.models.analytics import Analytics
from app.routes.auth import get_current_user
from app.services.ai import AIService

router = APIRouter(prefix="/interviews", tags=["Interviews"])

# Pydantic Schemas
class StartInterviewRequest(BaseModel):
    role: str
    category: str
    difficulty: str
    question_count: Optional[int] = 5

class SubmitAnswerRequest(BaseModel):
    answer: str

@router.post("/start")
def start_interview(
    req: StartInterviewRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Use user's preferred model or default
    model = current_user.preferred_model or "llama3.1"
    
    # 1. Generate questions using AI
    questions = AIService.generate_questions(
        role=req.role,
        category=req.category,
        difficulty=req.difficulty,
        count=req.question_count,
        model=model
    )
    
    if not questions:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate interview questions."
        )
        
    # 2. Setup internal state JSON
    state = {
        "questions": questions,
        "answers": [],
        "evaluations": [],
        "current_index": 0
    }
    
    # 3. Create interview row
    db_interview = Interview(
        user_id=current_user.id,
        role=req.role,
        difficulty=req.difficulty,
        category=req.category,
        status="ongoing",
        history=json.dumps(state),
        feedback="{}"
    )
    
    db.add(db_interview)
    db.commit()
    db.refresh(db_interview)
    
    return {
        "id": db_interview.id,
        "role": db_interview.role,
        "difficulty": db_interview.difficulty,
        "category": db_interview.category,
        "status": db_interview.status,
        "current_question": questions[0],
        "current_index": 0,
        "total_questions": len(questions)
    }

@router.post("/{interview_id}/respond")
def respond_interview(
    interview_id: int,
    req: SubmitAnswerRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    interview = db.query(Interview).filter(
        Interview.id == interview_id,
        Interview.user_id == current_user.id
    ).first()
    
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found.")
        
    if interview.status == "completed":
        raise HTTPException(status_code=400, detail="This interview has already been completed.")
        
    state = json.loads(interview.history)
    current_index = state.get("current_index", 0)
    questions = state.get("questions", [])
    answers = state.get("answers", [])
    evaluations = state.get("evaluations", [])
    
    if current_index >= len(questions):
         raise HTTPException(status_code=400, detail="No more questions to answer.")
         
    current_question = questions[current_index]
    
    # 1. Run AI evaluation on this answer
    model = current_user.preferred_model or "llama3.1"
    evaluation = AIService.evaluate_answer(
        question=current_question,
        answer=req.answer,
        role=interview.role,
        category=interview.category,
        difficulty=interview.difficulty,
        model=model
    )
    
    # 2. Update state
    answers.append(req.answer)
    evaluations.append(evaluation)
    current_index += 1
    state["answers"] = answers
    state["evaluations"] = evaluations
    state["current_index"] = current_index
    
    interview.history = json.dumps(state)
    
    # 3. Check if interview is finished
    if current_index >= len(questions):
        # Auto-complete
        interview.status = "completed"
        
        # Calculate averages for overall scores
        avg_tech = sum(e.get("technical_score", 0) for e in evaluations) / len(evaluations)
        avg_comm = sum(e.get("communication_score", 0) for e in evaluations) / len(evaluations)
        avg_conf = sum(e.get("confidence_score", 0) for e in evaluations) / len(evaluations)
        avg_overall = sum(e.get("overall_score", 0) for e in evaluations) / len(evaluations)
        
        interview.score = round(avg_overall, 1)
        
        # Compile structured final feedback report
        strengths = []
        weaknesses = []
        suggestions = []
        for e in evaluations:
            strengths.extend(e.get("strengths", []))
            weaknesses.extend(e.get("weaknesses", []))
            suggestions.extend(e.get("suggestions", []))
            
        # De-duplicate suggestions/strengths lists
        strengths = list(set(strengths))[:5]
        weaknesses = list(set(weaknesses))[:5]
        suggestions = list(set(suggestions))[:5]
        
        final_feedback = {
            "technical_score": round(avg_tech, 1),
            "communication_score": round(avg_comm, 1),
            "confidence_score": round(avg_conf, 1),
            "overall_score": round(avg_overall, 1),
            "strengths": strengths,
            "weaknesses": weaknesses,
            "suggestions": suggestions
        }
        interview.feedback = json.dumps(final_feedback)
        
        # Add entry into Analytics table
        db_analytics = Analytics(
            user_id=current_user.id,
            score=round(avg_overall, 1),
            confidence=round(avg_conf, 1),
            technical=round(avg_tech, 1),
            communication=round(avg_comm, 1),
            category=interview.category
        )
        db.add(db_analytics)
        db.commit()
        db.refresh(interview)
        
        return {
            "status": "completed",
            "evaluation": evaluation,
            "final_feedback": final_feedback,
            "next_question": None,
            "current_index": current_index,
            "total_questions": len(questions)
        }
        
    db.commit()
    
    return {
        "status": "ongoing",
        "evaluation": evaluation,
        "next_question": questions[current_index],
        "current_index": current_index,
        "total_questions": len(questions)
    }

@router.post("/{interview_id}/skip")
def skip_question(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # To skip, we just submit a dummy answer "Question skipped by user."
    return respond_interview(
        interview_id=interview_id,
        req=SubmitAnswerRequest(answer="[Question skipped by candidate]"),
        current_user=current_user,
        db=db
    )

@router.post("/{interview_id}/complete")
def complete_interview(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    interview = db.query(Interview).filter(
        Interview.id == interview_id,
        Interview.user_id == current_user.id
    ).first()
    
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found.")
        
    if interview.status == "completed":
        return {"status": "completed", "feedback": json.loads(interview.feedback)}
        
    state = json.loads(interview.history)
    evaluations = state.get("evaluations", [])
    questions = state.get("questions", [])
    
    if not evaluations:
        # If user completed without answering anything, give default zeroes
        evaluations.append({
            "technical_score": 0, "communication_score": 0, "confidence_score": 0, "overall_score": 0,
            "strengths": [], "weaknesses": ["Interview ended prematurely without answers."], "suggestions": ["Try to answer some questions next time."]
        })
        
    interview.status = "completed"
    
    avg_tech = sum(e.get("technical_score", 0) for e in evaluations) / len(evaluations)
    avg_comm = sum(e.get("communication_score", 0) for e in evaluations) / len(evaluations)
    avg_conf = sum(e.get("confidence_score", 0) for e in evaluations) / len(evaluations)
    avg_overall = sum(e.get("overall_score", 0) for e in evaluations) / len(evaluations)
    
    interview.score = round(avg_overall, 1)
    
    strengths = []
    weaknesses = []
    suggestions = []
    for e in evaluations:
        strengths.extend(e.get("strengths", []))
        weaknesses.extend(e.get("weaknesses", []))
        suggestions.extend(e.get("suggestions", []))
        
    strengths = list(set(strengths))[:5]
    weaknesses = list(set(weaknesses))[:5]
    suggestions = list(set(suggestions))[:5]
    
    final_feedback = {
        "technical_score": round(avg_tech, 1),
        "communication_score": round(avg_comm, 1),
        "confidence_score": round(avg_conf, 1),
        "overall_score": round(avg_overall, 1),
        "strengths": strengths,
        "weaknesses": weaknesses,
        "suggestions": suggestions
    }
    interview.feedback = json.dumps(final_feedback)
    
    # Save to Analytics table
    db_analytics = Analytics(
        user_id=current_user.id,
        score=round(avg_overall, 1),
        confidence=round(avg_conf, 1),
        technical=round(avg_tech, 1),
        communication=round(avg_comm, 1),
        category=interview.category
    )
    db.add(db_analytics)
    db.commit()
    db.refresh(interview)
    
    return {
        "status": "completed",
        "final_feedback": final_feedback
    }

@router.get("/history")
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    interviews = db.query(Interview).filter(
        Interview.user_id == current_user.id
    ).order_by(Interview.created_at.desc()).all()
    
    res = []
    for i in interviews:
        res.append({
            "id": i.id,
            "role": i.role,
            "category": i.category,
            "difficulty": i.difficulty,
            "score": i.score,
            "status": i.status,
            "created_at": i.created_at
        })
    return res

@router.get("/{interview_id}")
def get_interview_detail(
    interview_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    interview = db.query(Interview).filter(
        Interview.id == interview_id,
        Interview.user_id == current_user.id
    ).first()
    
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found.")
        
    state = json.loads(interview.history)
    feedback = json.loads(interview.feedback)
    
    # Merge detailed Q&A mapping
    qa_list = []
    questions = state.get("questions", [])
    answers = state.get("answers", [])
    evals = state.get("evaluations", [])
    
    for i in range(len(questions)):
        qa_list.append({
            "question": questions[i],
            "answer": answers[i] if i < len(answers) else None,
            "evaluation": evals[i] if i < len(evals) else None
        })
        
    return {
        "id": interview.id,
        "role": interview.role,
        "difficulty": interview.difficulty,
        "category": interview.category,
        "score": interview.score,
        "status": interview.status,
        "created_at": interview.created_at,
        "qa": qa_list,
        "feedback": feedback
    }
