"""Router de Análisis IA de CVs"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import Candidate, Job
from services.ai_service import analyze_cv_with_ai
from services.cv_parser import extract_text_from_pdf
from services.email_service import send_contact_email
import json, os

router = APIRouter()


@router.post("/{candidate_id}")
def analyze_candidate(candidate_id: int, db: Session = Depends(get_db)):
    """Analiza el CV de un candidato con IA y actualiza su score"""
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidato no encontrado")

    # Obtener texto del CV
    cv_text = candidate.cv_text or ""
    if not cv_text and candidate.cv_filename:
        file_path = os.path.join("uploads", candidate.cv_filename)
        if os.path.exists(file_path):
            with open(file_path, "rb") as f:
                cv_text = extract_text_from_pdf(f.read())
            candidate.cv_text = cv_text

    if not cv_text:
        cv_text = f"Candidato: {candidate.name}. Email: {candidate.email}"

    # Obtener requisitos del puesto
    job = db.query(Job).filter(Job.id == candidate.job_id).first() if candidate.job_id else None
    job_requirements = job.requirements if job else "Puesto general en la empresa"
    job_title = job.title if job else "Puesto Corporativo"

    # Analizar con IA
    result = analyze_cv_with_ai(cv_text, job_requirements, job_title)

    # Actualizar candidato
    candidate.ai_score = result["score"]
    candidate.ai_summary = result["summary"]
    candidate.skills_found = json.dumps(result["skills_found"])
    candidate.experience_years = result["experience_years"]
    candidate.education = result["education"]
    candidate.status = "reviewed"

    # Auto-shortlist si pasa el umbral
    threshold = job.score_threshold if job else 70
    if result["score"] >= threshold:
        candidate.status = "shortlisted"

    db.commit()
    db.refresh(candidate)

    return {
        "candidate_id": candidate_id,
        "name": candidate.name,
        "score": result["score"],
        "summary": result["summary"],
        "skills_found": result["skills_found"],
        "experience_years": result["experience_years"],
        "education": result["education"],
        "strengths": result.get("strengths", []),
        "gaps": result.get("gaps", []),
        "recommendation": result["recommendation"],
        "interview_suggested": result["interview_suggested"],
        "status": candidate.status,
    }


@router.post("/batch/{job_id}")
def analyze_all_candidates(job_id: int, db: Session = Depends(get_db)):
    """Analiza todos los candidatos pendientes de un puesto"""
    candidates = db.query(Candidate).filter(
        Candidate.job_id == job_id,
        Candidate.status == "pending"
    ).all()

    if not candidates:
        return {"message": "No hay candidatos pendientes de análisis", "processed": 0}

    results = []
    for c in candidates:
        try:
            job = db.query(Job).filter(Job.id == job_id).first()
            cv_text = c.cv_text or f"Candidato: {c.name}"
            result = analyze_cv_with_ai(
                cv_text,
                job.requirements if job else "",
                job.title if job else "Puesto"
            )
            c.ai_score = result["score"]
            c.ai_summary = result["summary"]
            c.skills_found = json.dumps(result["skills_found"])
            c.experience_years = result["experience_years"]
            c.education = result["education"]
            threshold = job.score_threshold if job else 70
            c.status = "shortlisted" if result["score"] >= threshold else "reviewed"
            db.commit()
            results.append({"id": c.id, "name": c.name, "score": result["score"], "status": c.status})
        except Exception as e:
            results.append({"id": c.id, "name": c.name, "error": str(e)})

    return {"processed": len(results), "results": results}
