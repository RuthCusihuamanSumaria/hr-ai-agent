"""Servicio de extracción de texto de CVs en PDF"""
import io
import re


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extrae texto de un archivo PDF. Intenta con pdfplumber, luego PyMuPDF."""
    text = ""
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
        if text.strip():
            return text.strip()
    except Exception:
        pass

    try:
        import fitz  # PyMuPDF
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        for page in doc:
            text += page.get_text()
        doc.close()
        if text.strip():
            return text.strip()
    except Exception:
        pass

    return "No se pudo extraer texto del PDF."


def extract_email_from_text(text: str) -> str:
    """Extrae el primer email encontrado en el texto."""
    match = re.search(r"[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}", text)
    return match.group(0) if match else ""


def extract_phone_from_text(text: str) -> str:
    """Extrae el primer número de teléfono del texto."""
    match = re.search(r"[\+]?[\d\s\-\(\)]{7,15}", text)
    return match.group(0).strip() if match else ""


def extract_name_from_text(text: str) -> str:
    """Intenta extraer el nombre del candidato (primera línea significativa)."""
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    for line in lines[:5]:
        # Nombre típicamente 2-4 palabras, sin números ni símbolos especiales
        if re.match(r"^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{5,50}$", line):
            return line
    return lines[0] if lines else "Candidato"
