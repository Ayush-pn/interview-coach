from sqlalchemy import Column, Integer, Float, String, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.database.session import Base

class Analytics(Base):
    __tablename__ = "analytics"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    score = Column(Float, default=0.0)
    confidence = Column(Float, default=0.0)
    technical = Column(Float, default=0.0)
    communication = Column(Float, default=0.0)
    category = Column(String, default="General") # Behavioral, Technical, etc.
    created_at = Column(DateTime(timezone=True), server_default=func.now())
