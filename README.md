# TalentAI Recruiter — Agente IA de RRHH 🤖

<div align="center">
  <h3>Sistema inteligente de reclutamiento con IA</h3>
  <p>Análisis de CVs • Filtrado de Candidatos • Contacto Automatizado • Agendamiento de Entrevistas</p>

  ![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)
  ![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688?logo=fastapi)
  ![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
  ![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)
  ![Gemini](https://img.shields.io/badge/Gemini-1.5_Flash-4285F4?logo=google)
</div>

---

## 📋 Descripción

**TalentAI Recruiter** es un agente de inteligencia artificial diseñado para automatizar el proceso de reclutamiento de una agencia de Recursos Humanos. Utiliza **Google Gemini AI** para analizar CVs, evaluar candidatos y gestionar todo el proceso desde la recepción del currículum hasta el agendamiento de la entrevista.

### ✨ Funcionalidades principales

| Módulo | Descripción |
|--------|------------|
| 📄 **Análisis de CVs** | Sube PDFs y el agente IA extrae habilidades, experiencia y genera un score de idoneidad |
| 🎯 **Filtrado Inteligente** | Ranking automático de candidatos por score (0-100) con umbral configurable por puesto |
| 📧 **Contacto Automatizado** | Envío de correos personalizados a candidatos preseleccionados |
| 📅 **Agendamiento** | Reserva de entrevistas con notificación automática por email |
| 💬 **Chat Agente IA** | Interfaz conversacional para el equipo de RRHH |
| 📊 **Dashboard** | Métricas en tiempo real del proceso de reclutamiento |

---

## 🏗 Arquitectura

```
hr-ai-agent/
├── backend/                 # API REST (Python + FastAPI)
│   ├── main.py             # Punto de entrada de la aplicación
│   ├── config.py           # Variables de entorno
│   ├── database.py         # SQLite + SQLAlchemy
│   ├── models/
│   │   └── models.py       # Job, Candidate, Interview
│   ├── routers/
│   │   ├── jobs.py         # CRUD puestos de trabajo
│   │   ├── candidates.py   # Gestión de candidatos + CV upload
│   │   ├── analysis.py     # Análisis IA de CVs
│   │   ├── interviews.py   # Agendamiento de entrevistas
│   │   └── chat.py         # Chat conversacional
│   ├── services/
│   │   ├── ai_service.py   # Integración Google Gemini
│   │   ├── cv_parser.py    # Extracción de texto de PDFs
│   │   └── email_service.py # Envío de correos SMTP
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                # Dashboard React (Vite)
│   ├── src/
│   │   ├── App.jsx         # Router principal
│   │   ├── index.css       # Design System completo
│   │   ├── mockData.js     # Datos de demo
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Jobs.jsx
│   │   │   ├── Candidates.jsx
│   │   │   ├── Analysis.jsx
│   │   │   ├── Interviews.jsx
│   │   │   └── Chat.jsx
│   │   └── components/
│   │       └── Sidebar.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── nginx.conf
│   └── Dockerfile
│
├── docker-compose.yml       # Orquestación de servicios
├── .env.example             # Plantilla de variables de entorno
└── .github/
    └── workflows/
        └── deploy.yml       # CI/CD → OCI
```

---

## 🚀 Instalación y Uso

### Prerrequisitos

- [Docker](https://docs.docker.com/get-docker/) + Docker Compose
- [Node.js 20+](https://nodejs.org/) (solo para desarrollo local)
- [Python 3.11+](https://www.python.org/) (solo para desarrollo local)
- [Google Gemini API Key](https://aistudio.google.com/app/apikey) (gratis)

### Modo Demo (Solo Frontend — sin backend)

```bash
git clone https://github.com/tu-usuario/hr-ai-agent.git
cd hr-ai-agent/frontend
npm install
npm run dev
# Abrir: http://localhost:5173
```

### Desarrollo completo (Frontend + Backend)

```bash
git clone https://github.com/tu-usuario/hr-ai-agent.git
cd hr-ai-agent

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tu GEMINI_API_KEY

# Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
# API: http://localhost:8000/docs

# Frontend (nueva terminal)
cd frontend
npm install
npm run dev
# UI: http://localhost:5173
```

### Producción con Docker

```bash
git clone https://github.com/tu-usuario/hr-ai-agent.git
cd hr-ai-agent
cp .env.example .env   # Editar con valores reales
docker compose up --build -d

# Frontend: http://localhost
# Backend:  http://localhost:8000/docs
```

---

## ☁️ Deploy en OCI (Oracle Cloud - Free Tier)

```bash
# 1. Conectarse a la VM de OCI
ssh -i ~/.ssh/oci_key ubuntu@<IP_PUBLICA>

# 2. Clonar el repo
git clone https://github.com/tu-usuario/hr-ai-agent.git
cd hr-ai-agent

# 3. Configurar .env
cp .env.example .env && nano .env

# 4. Levantar servicios
docker compose up --build -d

# 5. Verificar
curl http://localhost:8000/health
```

> **OCI Free Tier** ofrece VMs ARM de hasta 4 OCPU / 24 GB RAM de forma **permanente y gratuita**.

---

## 🔑 Variables de Entorno

| Variable | Descripción | Requerido |
|----------|-------------|-----------|
| `GEMINI_API_KEY` | API Key de Google Gemini | ✅ Para análisis real |
| `SMTP_USER` | Email para envío de correos | ⚡ Para emails reales |
| `SMTP_PASS` | App Password de Gmail | ⚡ Para emails reales |
| `SCORE_THRESHOLD` | Umbral de score para preselección (default: 70) | ❌ Opcional |

---

## 📸 Screenshots

| Dashboard | Candidatos | Análisis IA | Chat |
|-----------|-----------|-------------|------|
| Métricas y gráficas | Score rings animados | Upload PDF + resultado | Conversación contextual |

---

## 🤖 Flujo del Agente IA

```
CV PDF → Extracción de texto → Gemini AI analiza →
Score 0-100 + Resumen + Habilidades →
Filtrado automático (score ≥ umbral) →
Email de contacto → Agendamiento de entrevista
```

---
## 🤖 Demo del Agente

http://localhost:5173/chat

## 📄 Licencia

MIT License — Libre para uso académico y comercial.

---

<div align="center">
  <p>Construido con ❤️ usando FastAPI + React + Google Gemini AI</p>
</div>
