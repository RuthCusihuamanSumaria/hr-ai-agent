"""Router de Chat con el Agente IA"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db
from models.models import Candidate, Job, Interview
from services.ai_service import generate_chat_response

router = APIRouter()


class ChatMessage(BaseModel):
    message: str
    job_id: int | None = None


@router.post("/")
def chat_with_agent(data: ChatMessage, db: Session = Depends(get_db)):
    """Endpoint de chat conversacional con el agente IA de RRHH"""
    # Construir contexto del sistema
    total_candidates = db.query(Candidate).count()
    shortlisted = db.query(Candidate).filter(Candidate.status == "shortlisted").count()
    interviewed = db.query(Candidate).filter(Candidate.status == "interview_scheduled").count()
    open_jobs = db.query(Job).filter(Job.status == "open").count()
    upcoming_interviews = db.query(Interview).filter(Interview.status == "scheduled").count()

    context = f"""
Estado actual del sistema de reclutamiento:
- Total candidatos registrados: {total_candidates}
- Candidatos preseleccionados (shortlisted): {shortlisted}
- Entrevistas programadas: {interviewed}
- Puestos abiertos: {open_jobs}
- Próximas entrevistas: {upcoming_interviews}
"""

    response = generate_chat_response(data.message, context)
    return {"response": response, "context_used": True}
