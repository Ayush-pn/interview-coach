from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.database.session import Base

class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    filename = Column(String, nullable=False)
    ats_score = Column(Integer, default=0)
    analysis = Column(Text, default="{}") # JSON string containing skills, gaps, suggestions
    created_at = Column(DateTime(timezone=True), server_default=func.now())
