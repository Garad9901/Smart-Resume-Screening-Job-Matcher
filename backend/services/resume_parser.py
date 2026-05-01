import os
import re
import PyPDF2
from docx import Document

def extract_text_from_pdf(file_path: str) -> str:
    text = ""
    with open(file_path, "rb") as f:
        reader = PyPDF2.PdfReader(f)
        for page in reader.pages:
            text += page.extract_text() or ""
    return text.strip()

def extract_text_from_docx(file_path: str) -> str:
    doc = Document(file_path)
    return "\n".join([p.text for p in doc.paragraphs]).strip()

def extract_text(file_path: str) -> str:
    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_path)
    elif ext in (".docx", ".doc"):
        return extract_text_from_docx(file_path)
    elif ext == ".txt":
        with open(file_path, "r", encoding="utf-8") as f:
            return f.read().strip()
    raise ValueError(f"Unsupported file format: {ext}")

def extract_email(text: str) -> str:
    match = re.search(r'[\w.+-]+@[\w-]+\.[\w.-]+', text)
    return match.group(0) if match else None

def extract_phone(text: str) -> str:
    match = re.search(r'[\+]?[\d\s\-\(\)]{10,15}', text)
    return match.group(0).strip() if match else None

def extract_name(text: str) -> str:
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    return lines[0] if lines else "Unknown"

def extract_education(text: str) -> str:
    edu_keywords = ["b.tech", "b.e.", "m.tech", "m.e.", "bsc", "msc", "mba", "phd",
                     "bachelor", "master", "diploma", "engineering", "computer science",
                     "information technology", "b.sc", "m.sc", "bca", "mca"]
    text_lower = text.lower()
    found = []
    for kw in edu_keywords:
        if kw in text_lower:
            found.append(kw.upper())
    return ", ".join(found) if found else None

def extract_experience_years(text: str) -> float:
    patterns = [
        r'(\d+)\+?\s*years?\s*(?:of\s*)?(?:experience|exp)',
        r'experience\s*[:\-]?\s*(\d+)\+?\s*years?',
        r'(\d+)\+?\s*yrs?'
    ]
    for pat in patterns:
        match = re.search(pat, text, re.IGNORECASE)
        if match:
            return float(match.group(1))
    return 0.0

def parse_resume(file_path: str) -> dict:
    raw_text = extract_text(file_path)
    return {
        "raw_text": raw_text,
        "name": extract_name(raw_text),
        "email": extract_email(raw_text),
        "phone": extract_phone(raw_text),
        "education": extract_education(raw_text),
        "experience_years": extract_experience_years(raw_text)
    }
