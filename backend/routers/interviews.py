"""Router de Entrevistas y Agendamiento"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from database import get_db
from models.models import Interview, Candidate
from services.email_service import send_contact_email
from datetime import datetime

router = APIRouter()


class InterviewCreate(BaseModel):
    candidate_id: int
    interviewer: Optional[str] = "Equipo de RRHH"
    scheduled_at: datetime
    duration_minutes: Optional[int] = 60
    mode: Optional[str] = "virtual"
    meeting_link: Optional[str] = ""
    notes: Optional[str] = ""


class InterviewResponse(BaseModel):
    id: int
    candidate_id: int
    interviewer: str
    scheduled_at: datetime
    duration_minutes: int
    mode: str
    meeting_link: Optional[str]
    notes: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


@router.get("/", response_model=List[InterviewResponse])
def list_interviews(db: Session = Depends(get_db)):
    return db.query(Interview).order_by(Interview.scheduled_at).all()


@router.post("/", response_model=InterviewResponse, status_code=201)
def schedule_interview(data: InterviewCreate, db: Session = Depends(get_db)):
    """Agenda una entrevista y notifica al candidato por email"""
    candidate = db.query(Candidate).filter(Candidate.id == data.candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidato no encontrado")

    interview = Interview(**data.dict())
    db.add(interview)

    # Actualizar estado del candidato
    candidate.status = "interview_scheduled"
    candidate.contacted = True
    candidate.contact_date = datetime.utcnow()

    db.commit()
    db.refresh(interview)

    # Enviar correo de notificación
    send_contact_email(
        candidate_name=candidate.name,
        candidate_email=candidate.email,
        job_title="Puesto en Proceso",
        interview_date=data.scheduled_at.strftime("%d/%m/%Y %H:%M"),
        meeting_link=data.meeting_link,
    )

    return interview


@router.patch("/{interview_id}/status")
def update_status(interview_id: int, status: str, db: Session = Depends(get_db)):
    interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Entrevista no encontrada")
    interview.status = status
    db.commit()
    return {"message": f"Estado actualizado a '{status}'"}


@router.delete("/{interview_id}")
def cancel_interview(interview_id: int, db: Session = Depends(get_db)):
    interview = db.query(Interview).filter(Interview.id == interview_id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Entrevista no encontrada")
    interview.status = "cancelled"
    db.commit()
    return {"message": "Entrevista cancelada"}
