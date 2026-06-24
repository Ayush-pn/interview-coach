from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from app.database.session import get_db
from app.models.user import User
from app.models.interview import Interview
from app.models.resume import Resume
from app.models.analytics import Analytics
from app.routes.auth import get_current_user
import json
from typing import List, Dict, Any

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/summary")
def get_analytics_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # 1. Total Interviews
    total_interviews = db.query(Interview).filter(
        Interview.user_id == current_user.id
    ).count()
    
    # 2. Average Score
    avg_score_query = db.query(func.avg(Interview.score)).filter(
        Interview.user_id == current_user.id,
        Interview.status == "completed"
    ).scalar()
    avg_score = round(float(avg_score_query), 1) if avg_score_query else 0.0
    
    # 3. Latest Resume Score
    latest_resume = db.query(Resume).filter(
        Resume.user_id == current_user.id
    ).order_by(Resume.created_at.desc()).first()
    resume_score = latest_resume.ats_score if latest_resume else 0
    
    # 4. Improvement Rate (compare first interview score with last interview score)
    completed_interviews = db.query(Interview).filter(
        Interview.user_id == current_user.id,
        Interview.status == "completed"
    ).order_by(Interview.created_at.asc()).all()
    
    improvement_rate = 0.0
    if len(completed_interviews) >= 2:
        first_score = completed_interviews[0].score
        last_score = completed_interviews[-1].score
        if first_score > 0:
            improvement_rate = round(((last_score - first_score) / first_score) * 100, 1)
            
    # 5. Chart 1: Interview Progress & Trends (Recharts compatible)
    score_progress = []
    confidence_trend = []
    technical_trend = []
    for idx, i in enumerate(completed_interviews):
        date_str = i.created_at.strftime("%b %d")
        
        # Load feedback scores if available
        try:
            fb = json.loads(i.feedback)
        except Exception:
            fb = {}
            
        score_progress.append({
            "name": f"Session {idx+1}",
            "score": i.score,
            "date": date_str
        })
        
        confidence_trend.append({
            "name": f"Session {idx+1}",
            "confidence": fb.get("confidence_score", i.score),
            "date": date_str
        })
        
        technical_trend.append({
            "name": f"Session {idx+1}",
            "technical": fb.get("technical_score", i.score),
            "date": date_str
        })
        
    # Default values for charts if empty
    if not score_progress:
        score_progress = [{"name": "Start", "score": 0}]
        confidence_trend = [{"name": "Start", "confidence": 0}]
        technical_trend = [{"name": "Start", "technical": 0}]
        
    # 6. Skill Breakdown
    analytics_records = db.query(Analytics).filter(
        Analytics.user_id == current_user.id
    ).all()
    
    total_records = len(analytics_records)
    if total_records > 0:
        avg_tech = sum(r.technical for r in analytics_records) / total_records
        avg_comm = sum(r.communication for r in analytics_records) / total_records
        avg_conf = sum(r.confidence for r in analytics_records) / total_records
    else:
        # Fallback values
        avg_tech = 7.0
        avg_comm = 6.5
        avg_conf = 7.2
        
    skill_breakdown = [
        {"subject": "Technical", "A": round(avg_tech, 1), "fullMark": 10},
        {"subject": "Communication", "A": round(avg_comm, 1), "fullMark": 10},
        {"subject": "Structure", "A": round((avg_tech + avg_comm)/2, 1), "fullMark": 10},
        {"subject": "Confidence", "A": round(avg_conf, 1), "fullMark": 10},
        {"subject": "Keywords", "A": 7.5, "fullMark": 10}
    ]
    
    # 7. Category Analysis
    category_scores = {}
    for r in analytics_records:
        if r.category not in category_scores:
            category_scores[r.category] = []
        category_scores[r.category].append(r.score)
        
    category_analysis = []
    for cat, scores in category_scores.items():
        category_analysis.append({
            "category": cat,
            "average": round(sum(scores) / len(scores), 1)
        })
        
    if not category_analysis:
        category_analysis = [
            {"category": "Technical", "average": 7.5},
            {"category": "Behavioral", "average": 7.0},
            {"category": "System Design", "average": 6.5}
        ]
        
    # 8. Improvement suggestions
    suggestions = [
        "Structure behavioral answers strictly using Situation, Task, Action, and Result (STAR).",
        "Introduce system design topics by first defining scale requirements (e.g. QPS, data growth).",
        "Slow down your talking speed in vocal interview modes to improve clarity scores."
    ]
    
    # 9. Mock weekly / monthly comparisons
    weekly_progress = {
        "this_week": round(avg_score, 1),
        "last_week": max(0.0, round(avg_score - 0.5, 1)),
        "status": "improving" if avg_score > 0 else "neutral"
    }
    
    return {
        "stats": {
            "total_interviews": total_interviews,
            "average_score": avg_score,
            "resume_score": resume_score,
            "improvement_rate": improvement_rate
        },
        "score_progress": score_progress,
        "confidence_trend": confidence_trend,
        "technical_trend": technical_trend,
        "skill_breakdown": skill_breakdown,
        "category_analysis": category_analysis,
        "suggestions": suggestions,
        "weekly_progress": weekly_progress
    }
