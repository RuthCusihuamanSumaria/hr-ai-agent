"""Modelos SQLAlchemy — Candidato, Puesto, Entrevista"""
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    department = Column(String(100))
    description = Column(Text)
    requirements = Column(Text)        # JSON string con lista de requisitos
    skills_required = Column(Text)     # JSON string con habilidades
    experience_years = Column(Integer, default=0)
    salary_range = Column(String(100))
    location = Column(String(100))
    status = Column(String(20), default="open")  # open, closed, paused
    score_threshold = Column(Integer, default=70)
    created_at = Column(DateTime, default=datetime.utcnow)

    candidates = relationship("Candidate", back_populates="job")


class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=True)
    name = Column(String(200), nullable=False)
    email = Column(String(200), nullable=False)
    phone = Column(String(50))
    cv_filename = Column(String(300))
    cv_text = Column(Text)             # Texto extraído del CV
    ai_score = Column(Float, default=0.0)
    ai_summary = Column(Text)          # Resumen generado por IA
    skills_found = Column(Text)        # JSON string de habilidades detectadas
    experience_years = Column(Integer, default=0)
    education = Column(String(300))
    status = Column(String(30), default="pending")
    # pending | reviewed | shortlisted | contacted | interview_scheduled | rejected
    contacted = Column(Boolean, default=False)
    contact_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    job = relationship("Job", back_populates="candidates")
    interview = relationship("Interview", back_populates="candidate", uselist=False)


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    candidate_id = Column(Integer, ForeignKey("candidates.id"), nullable=False)
    interviewer = Column(String(200))
    scheduled_at = Column(DateTime, nullable=False)
    duration_minutes = Column(Integer, default=60)
    mode = Column(String(30), default="virtual")  # virtual | presencial
    meeting_link = Column(String(500))
    notes = Column(Text)
    status = Column(String(20), default="scheduled")  # scheduled | completed | cancelled
    created_at = Column(DateTime, default=datetime.utcnow)

    candidate = relationship("Candidate", back_populates="interview")
