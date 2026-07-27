"""Router de Puestos de Trabajo"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from database import get_db
from models.models import Job
from datetime import datetime

router = APIRouter()


class JobCreate(BaseModel):
    title: str
    department: Optional[str] = ""
    description: Optional[str] = ""
    requirements: Optional[str] = ""
    skills_required: Optional[str] = ""
    experience_years: Optional[int] = 0
    salary_range: Optional[str] = ""
    location: Optional[str] = ""
    score_threshold: Optional[int] = 70


class JobResponse(BaseModel):
    id: int
    title: str
    department: str
    description: str
    requirements: str
    skills_required: str
    experience_years: int
    salary_range: str
    location: str
    status: str
    score_threshold: int
    created_at: datetime

    class Config:
        from_attributes = True


@router.get("/", response_model=List[JobResponse])
def list_jobs(db: Session = Depends(get_db)):
    return db.query(Job).all()


@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Puesto no encontrado")
    return job


@router.post("/", response_model=JobResponse, status_code=201)
def create_job(data: JobCreate, db: Session = Depends(get_db)):
    job = Job(**data.dict())
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.put("/{job_id}", response_model=JobResponse)
def update_job(job_id: int, data: JobCreate, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Puesto no encontrado")
    for key, value in data.dict().items():
        setattr(job, key, value)
    db.commit()
    db.refresh(job)
    return job


@router.patch("/{job_id}/status")
def update_status(job_id: int, status: str, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Puesto no encontrado")
    job.status = status
    db.commit()
    return {"message": f"Estado actualizado a '{status}'"}


@router.delete("/{job_id}")
def delete_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Puesto no encontrado")
    db.delete(job)
    db.commit()
    return {"message": "Puesto eliminado"}
