"""Configuración y variables de entorno"""
import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # IA
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "demo_mode")

    # Base de datos
    db_path: str = os.getenv("DB_PATH", "./data/hr_agent.db")
    database_url: str = f"sqlite:///{os.getenv('DB_PATH', './data/hr_agent.db')}"

    # Email SMTP
    smtp_host: str = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port: int = int(os.getenv("SMTP_PORT", "587"))
    smtp_user: str = os.getenv("SMTP_USER", "")
    smtp_pass: str = os.getenv("SMTP_PASS", "")

    # App
    cors_origins: str = os.getenv("CORS_ORIGINS", "*")
    score_threshold: int = int(os.getenv("SCORE_THRESHOLD", "70"))

    class Config:
        env_file = ".env"


settings = Settings()
