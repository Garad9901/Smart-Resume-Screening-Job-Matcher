import os
import shutil
import logging
import uuid
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.resume import Resume
from schemas.resume import ResumeOut
from services.resume_parser import parse_resume
from services.skill_extractor import extract_skills
from config import UPLOAD_DIR, MAX_UPLOAD_SIZE
from typing import List

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/resumes", tags=["Resumes"])

@router.post("/upload", response_model=ResumeOut)
async def upload_resume(
    file: UploadFile = File(...),
    name: str = Form(None),
    db: Session = Depends(get_db)
):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in (".pdf", ".docx", ".doc", ".txt"):
        raise HTTPException(400, "Unsupported file format. Use PDF, DOCX, or TXT")

    content = await file.read()
    if len(content) > MAX_UPLOAD_SIZE:
        raise HTTPException(413, f"File too large. Max {MAX_UPLOAD_SIZE // (1024*1024)}MB")
    await file.seek(0)

    safe_name = f"{uuid.uuid4().hex[:8]}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, safe_name)

    try:
        with open(file_path, "wb") as f:
            shutil.copyfileobj(file.file, f)

        parsed = parse_resume(file_path)
        skills = extract_skills(parsed["raw_text"])

        resume = Resume(
            name=name or parsed["name"],
            email=parsed["email"],
            phone=parsed["phone"],
            file_path=file_path,
            raw_text=parsed["raw_text"],
            parsed_skills=skills,
            education=parsed["education"],
            experience_years=parsed["experience_years"]
        )
        db.add(resume)
        db.commit()
        db.refresh(resume)
        logger.info(f"Resume uploaded: {resume.name} (id={resume.id}, skills={len(skills)})")
        return resume
    except HTTPException:
        raise
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        logger.error(f"Resume upload failed: {e}", exc_info=True)
        raise HTTPException(500, f"Failed to process resume: {str(e)}")

@router.get("/", response_model=List[ResumeOut])
def list_resumes(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Resume).order_by(Resume.id.desc()).offset(skip).limit(limit).all()

@router.get("/{resume_id}", response_model=ResumeOut)
def get_resume(resume_id: int, db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(404, "Resume not found")
    return resume

@router.delete("/{resume_id}")
def delete_resume(resume_id: int, db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(404, "Resume not found")
    try:
        if resume.file_path and os.path.exists(resume.file_path):
            os.remove(resume.file_path)
    except OSError:
        logger.warning(f"Could not delete file: {resume.file_path}")
    db.delete(resume)
    db.commit()
    logger.info(f"Resume deleted: id={resume_id}")
    return {"message": "Deleted"}
