"""Router de Candidatos"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from database import get_db
from models.models import Candidate
from datetime import datetime
import os, shutil

router = APIRouter()
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


class CandidateResponse(BaseModel):
    id: int
    job_id: Optional[int]
    name: str
    email: str
    phone: Optional[str]
    cv_filename: Optional[str]
    ai_score: float
    ai_summary: Optional[str]
    skills_found: Optional[str]
    experience_years: int
    education: Optional[str]
    status: str
    contacted: bool
    created_at: datetime

    class Config:
        from_attributes = True


@router.get("/", response_model=List[CandidateResponse])
def list_candidates(
    job_id: Optional[int] = None,
    status: Optional[str] = None,
    min_score: Optional[float] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Candidate)
    if job_id:
        query = query.filter(Candidate.job_id == job_id)
    if status:
        query = query.filter(Candidate.status == status)
    if min_score is not None:
        query = query.filter(Candidate.ai_score >= min_score)
    return query.order_by(Candidate.ai_score.desc()).all()


@router.get("/{candidate_id}", response_model=CandidateResponse)
def get_candidate(candidate_id: int, db: Session = Depends(get_db)):
    c = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Candidato no encontrado")
    return c


@router.post("/upload-cv", status_code=201)
async def upload_cv(
    name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(""),
    job_id: Optional[int] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Sube un CV PDF y crea el registro del candidato"""
    # Guardar archivo
    safe_name = f"{email.replace('@','_')}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, safe_name)
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    candidate = Candidate(
        name=name,
        email=email,
        phone=phone,
        job_id=job_id,
        cv_filename=safe_name,
        status="pending",
    )
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    return {"id": candidate.id, "message": "CV subido exitosamente. Usa /api/analysis/{id} para analizar."}


@router.patch("/{candidate_id}/status")
def update_status(candidate_id: int, status: str, db: Session = Depends(get_db)):
    c = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Candidato no encontrado")
    c.status = status
    db.commit()
    return {"message": f"Estado actualizado a '{status}'"}


@router.delete("/{candidate_id}")
def delete_candidate(candidate_id: int, db: Session = Depends(get_db)):
    c = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Candidato no encontrado")
    db.delete(c)
    db.commit()
    return {"message": "Candidato eliminado"}
