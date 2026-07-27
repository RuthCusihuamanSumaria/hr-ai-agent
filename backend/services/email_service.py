"""Servicio de envío de correos a candidatos vía SMTP"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from config import settings
import logging

logger = logging.getLogger(__name__)


def send_contact_email(
    candidate_name: str,
    candidate_email: str,
    job_title: str,
    interview_date: str = None,
    meeting_link: str = None,
) -> bool:
    """
    Envía correo de contacto/invitación a un candidato.
    Retorna True si se envió correctamente, False si hubo error.
    """
    if not settings.smtp_user:
        logger.warning("SMTP no configurado — correo simulado")
        print(f"📧 [SIMULADO] Correo enviado a {candidate_email} para el puesto {job_title}")
        return True

    try:
        subject = f"Invitación al proceso de selección — {job_title}"

        if interview_date:
            body_html = f"""
<html><body style="font-family: Arial, sans-serif; color: #333;">
<div style="max-width:600px; margin:auto; padding:20px; border:1px solid #ddd; border-radius:8px;">
  <h2 style="color:#4f46e5;">¡Felicitaciones, {candidate_name}!</h2>
  <p>Hemos revisado tu CV y nos complace informarte que has sido <strong>seleccionado/a</strong>
  para continuar en el proceso de selección para el puesto de <strong>{job_title}</strong>.</p>
  <div style="background:#f0f4ff; padding:15px; border-radius:6px; margin:20px 0;">
    <h3 style="color:#4f46e5; margin:0 0 10px;">📅 Detalles de la Entrevista</h3>
    <p><strong>Fecha y Hora:</strong> {interview_date}</p>
    <p><strong>Modalidad:</strong> Virtual</p>
    {"<p><strong>Link:</strong> <a href='" + meeting_link + "'>" + meeting_link + "</a></p>" if meeting_link else ""}
  </div>
  <p>Si tienes alguna pregunta, no dudes en responder a este correo.</p>
  <p>¡Mucho éxito!</p>
  <p><em>Equipo de Reclutamiento — TalentAI</em></p>
</div></body></html>"""
        else:
            body_html = f"""
<html><body style="font-family: Arial, sans-serif; color: #333;">
<div style="max-width:600px; margin:auto; padding:20px; border:1px solid #ddd; border-radius:8px;">
  <h2 style="color:#4f46e5;">Hola, {candidate_name}</h2>
  <p>Hemos revisado tu CV para el puesto de <strong>{job_title}</strong> y tu perfil ha captado
  nuestra atención.</p>
  <p>Nos pondremos en contacto contigo en los próximos días para coordinar los siguientes pasos
  del proceso de selección.</p>
  <p><em>Equipo de Reclutamiento — TalentAI</em></p>
</div></body></html>"""

        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = settings.smtp_user
        msg["To"] = candidate_email
        msg.attach(MIMEText(body_html, "html"))

        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            server.starttls()
            server.login(settings.smtp_user, settings.smtp_pass)
            server.sendmail(settings.smtp_user, candidate_email, msg.as_string())

        logger.info(f"Correo enviado exitosamente a {candidate_email}")
        return True

    except Exception as e:
        logger.error(f"Error enviando correo a {candidate_email}: {e}")
        return False
