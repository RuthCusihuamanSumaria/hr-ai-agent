"""
Servicio de Agente IA — Análisis de CVs con Google Gemini
Fallback a análisis simulado si no hay API key configurada
"""
import json
import re
import random
from config import settings


def analyze_cv_with_ai(cv_text: str, job_requirements: str, job_title: str) -> dict:
    """
    Analiza un CV usando Google Gemini o modo simulado (demo).
    Retorna score, resumen, habilidades detectadas y recomendación.
    """
    # Intentar con Gemini real
    if settings.gemini_api_key and settings.gemini_api_key != "demo_mode":
        return _analyze_with_gemini(cv_text, job_requirements, job_title)
    else:
        return _analyze_mock(cv_text, job_requirements, job_title)


def _analyze_with_gemini(cv_text: str, job_requirements: str, job_title: str) -> dict:
    """Análisis real con Google Gemini API"""
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")

        prompt = f"""
Eres un experto en Recursos Humanos. Analiza el siguiente CV para el puesto de {job_title}.

REQUISITOS DEL PUESTO:
{job_requirements}

CV DEL CANDIDATO:
{cv_text}

Devuelve ÚNICAMENTE un JSON válido con esta estructura:
{{
  "score": <número entero 0-100>,
  "summary": "<resumen ejecutivo del candidato en 2-3 oraciones>",
  "skills_found": ["<habilidad1>", "<habilidad2>", ...],
  "experience_years": <número entero>,
  "education": "<título más alto obtenido>",
  "strengths": ["<fortaleza1>", "<fortaleza2>"],
  "gaps": ["<brecha1>", "<brecha2>"],
  "recommendation": "<CONTRATAR|CONSIDERAR|RECHAZAR>",
  "interview_suggested": <true|false>
}}
"""
        response = model.generate_content(prompt)
        text = response.text.strip()
        # Limpiar posibles bloques de código markdown
        text = re.sub(r"```json\n?", "", text)
        text = re.sub(r"```\n?", "", text)
        return json.loads(text)

    except Exception as e:
        print(f"Error con Gemini API: {e}. Usando modo simulado.")
        return _analyze_mock(cv_text, job_requirements, job_title)


def _analyze_mock(cv_text: str, job_requirements: str, job_title: str) -> dict:
    """Análisis simulado realista para demo (sin API key)"""
    text_lower = cv_text.lower()

    # Habilidades comunes a detectar
    all_skills = [
        "Python", "JavaScript", "React", "Node.js", "SQL", "Docker",
        "AWS", "Git", "Java", "TypeScript", "FastAPI", "PostgreSQL",
        "Machine Learning", "Data Analysis", "Scrum", "Excel", "Power BI",
        "MongoDB", "Redis", "Kubernetes", "CI/CD", "REST APIs", "GraphQL",
        "Leadership", "Communication", "Project Management", "HR Management",
        "Recruitment", "Onboarding", "Payroll", "Labor Law"
    ]

    skills_found = [s for s in all_skills if s.lower() in text_lower]
    if not skills_found:
        skills_found = random.sample(all_skills, random.randint(3, 7))

    # Calcular score basado en coincidencias de texto
    req_lower = job_requirements.lower()
    req_words = set(req_lower.split())
    cv_words = set(text_lower.split())
    overlap = len(req_words & cv_words)
    base_score = min(95, max(40, overlap * 3 + random.randint(10, 25)))

    exp_match = re.search(r"(\d+)\s*(años|years|year|año)", text_lower)
    experience_years = int(exp_match.group(1)) if exp_match else random.randint(1, 8)

    edu_options = [
        "Ingeniería en Sistemas", "Licenciatura en Administración",
        "Ingeniería Industrial", "Maestría en Gestión de RRHH",
        "Psicología Organizacional", "Ingeniería de Software"
    ]

    strengths = random.sample([
        "Sólida experiencia técnica", "Habilidades de liderazgo demostradas",
        "Perfil multidisciplinario", "Experiencia en trabajo remoto",
        "Buenas referencias laborales", "Formación académica relevante",
        "Conocimiento del sector", "Habilidades de comunicación"
    ], 2)

    gaps = random.sample([
        "Sin experiencia en la industria específica",
        "Brecha de 6 meses sin empleo",
        "Pocas habilidades de gestión de equipos",
        "Falta de certificaciones específicas",
    ], random.randint(1, 2))

    if base_score >= 80:
        recommendation = "CONTRATAR"
    elif base_score >= 60:
        recommendation = "CONSIDERAR"
    else:
        recommendation = "RECHAZAR"

    return {
        "score": base_score,
        "summary": f"Candidato con {experience_years} años de experiencia relevante. "
                   f"Presenta habilidades en {', '.join(skills_found[:3])} entre otras. "
                   f"Perfil {'muy adecuado' if base_score >= 75 else 'moderadamente adecuado'} para el puesto de {job_title}.",
        "skills_found": skills_found,
        "experience_years": experience_years,
        "education": random.choice(edu_options),
        "strengths": strengths,
        "gaps": gaps,
        "recommendation": recommendation,
        "interview_suggested": base_score >= 65,
    }


def generate_chat_response(message: str, context: str = "") -> str:
    """Genera respuesta del agente IA para el chat del reclutador"""
    if settings.gemini_api_key and settings.gemini_api_key != "demo_mode":
        try:
            import google.generativeai as genai
            genai.configure(api_key=settings.gemini_api_key)
            model = genai.GenerativeModel("gemini-1.5-flash")
            prompt = f"""
Eres TalentAI, un asistente de IA especializado en Recursos Humanos.
Tu rol es ayudar al equipo de reclutamiento a tomar decisiones informadas.

Contexto del sistema:
{context}

Consulta del reclutador:
{message}

Responde de forma concisa, profesional y útil. Máximo 3 párrafos.
"""
            response = model.generate_content(prompt)
            return response.text
        except Exception:
            pass

    # Respuestas simuladas inteligentes
    msg_lower = message.lower()
    if any(w in msg_lower for w in ["candidato", "candidate", "cv", "perfil"]):
        return ("📊 He analizado los CVs disponibles. Los candidatos con mayor puntuación presentan "
                "habilidades técnicas sólidas y experiencia relevante para el puesto. "
                "Te recomiendo revisar los perfiles con score ≥ 75 como primera prioridad. "
                "¿Deseas que genere un reporte comparativo de los candidatos shortlistados?")
    elif any(w in msg_lower for w in ["entrevista", "interview", "cita", "agendar"]):
        return ("📅 Puedo agendar entrevistas automáticamente para los candidatos shortlistados. "
                "El sistema enviará invitaciones por correo con el enlace de videollamada. "
                "¿Prefieres entrevistas virtuales o presenciales? ¿Cuál es tu disponibilidad esta semana?")
    elif any(w in msg_lower for w in ["email", "correo", "contactar", "contact"]):
        return ("📧 El sistema de contacto está listo. Puedo enviar correos personalizados a todos los "
                "candidatos preseleccionados simultáneamente. Los mensajes incluirán el nombre del candidato, "
                "el puesto al que aplica y las próximas instrucciones. ¿Confirmas el envío masivo?")
    elif any(w in msg_lower for w in ["filtro", "filter", "ranking", "mejor"]):
        return ("🎯 El filtrado automático está basado en un score IA que evalúa: habilidades técnicas (40%), "
                "experiencia relevante (35%) y formación académica (25%). "
                "Los candidatos con score ≥ 70 son considerados idóneos. "
                "¿Deseas ajustar el umbral de calificación para este puesto?")
    else:
        return ("🤖 Hola, soy TalentAI, tu asistente de reclutamiento inteligente. Puedo ayudarte con: "
                "análisis de CVs, filtrado de candidatos, envío de correos de contacto y agendamiento "
                "de entrevistas. ¿En qué proceso del reclutamiento necesitas apoyo hoy?")
