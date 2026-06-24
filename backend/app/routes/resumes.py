import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.resume import Resume
from app.routes.auth import get_current_user
from app.services.parser import ResumeParserService
from app.services.ai import AIService

router = APIRouter(prefix="/resumes", tags=["Resumes"])

@router.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    target_role: str = Form("Frontend Developer"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # 1. Read file bytes
    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )
        
    # 2. Extract text from resume using parser
    resume_text = ResumeParserService.parse_resume(file.filename, file_bytes)
    
    # 3. Call AI service to evaluate ATS score and parse
    model = current_user.preferred_model or "llama3.1"
    analysis = AIService.analyze_resume(resume_text, target_role, model)
    
    # 4. Save to Database
    db_resume = Resume(
        user_id=current_user.id,
        filename=file.filename,
        ats_score=analysis.get("ats_score", 0),
        analysis=json.dumps(analysis)
    )
    db.add(db_resume)
    db.commit()
    db.refresh(db_resume)
    
    return {
        "id": db_resume.id,
        "filename": db_resume.filename,
        "ats_score": db_resume.ats_score,
        "analysis": analysis,
        "created_at": db_resume.created_at
    }

@router.get("/history")
def get_resume_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resumes = db.query(Resume).filter(
        Resume.user_id == current_user.id
    ).order_by(Resume.created_at.desc()).all()
    
    res = []
    for r in resumes:
        res.append({
            "id": r.id,
            "filename": r.filename,
            "ats_score": r.ats_score,
            "analysis": json.loads(r.analysis),
            "created_at": r.created_at
        })
    return res
