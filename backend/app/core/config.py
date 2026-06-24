import os
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Interview Coach Platform"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super_secret_interview_coach_key_change_me_in_production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # SQLite fallback, or PostgreSQL if provided
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./interview_coach.db")
    
    # Ollama config
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "llama3.1")  # default model, can be overridden by user settings
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
