"""
TalentAI Recruiter — Backend Principal
Agente de IA para Recursos Humanos
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from config import settings
from database import engine, Base
from routers import candidates, jobs, analysis, interviews, chat

# Crear tablas en la base de datos
Base.metadata.create_all(bind=engine)

# Crear directorio de uploads si no existe
os.makedirs("uploads", exist_ok=True)
os.makedirs("data", exist_ok=True)

app = FastAPI(
    title="TalentAI Recruiter API",
    description="Agente de IA para Recursos Humanos — Análisis de CVs, Filtrado de Candidatos, Agendamiento de Entrevistas",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS — permitir peticiones desde el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registrar routers
app.include_router(jobs.router, prefix="/api/jobs", tags=["Puestos de Trabajo"])
app.include_router(candidates.router, prefix="/api/candidates", tags=["Candidatos"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["Análisis IA"])
app.include_router(interviews.router, prefix="/api/interviews", tags=["Entrevistas"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat Agente IA"])


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "🤖 TalentAI Recruiter API funcionando",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "TalentAI Recruiter"}
