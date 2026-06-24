from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.database.session import Base

class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    role = Column(String, nullable=False)
    difficulty = Column(String, nullable=False)
    category = Column(String, nullable=False) # e.g. Technical, Behavioral, System Design
    score = Column(Float, default=0.0)
    status = Column(String, default="ongoing") # ongoing, completed
    history = Column(Text, default="[]") # JSON string containing list of {"question": "...", "answer": "...", "eval": {...}}
    feedback = Column(Text, default="{}") # JSON string containing overall platform feedback
    created_at = Column(DateTime(timezone=True), server_default=func.now())
