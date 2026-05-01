import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.job import Job
from schemas.job import JobCreate, JobOut
from services.skill_extractor import extract_skills_from_job
from typing import List

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/jobs", tags=["Jobs"])

@router.post("/", response_model=JobOut)
def create_job(job: JobCreate, db: Session = Depends(get_db)):
    try:
        auto_skills = extract_skills_from_job(job.description)
        all_skills = sorted(set([s.lower() for s in job.required_skills] + auto_skills))

        db_job = Job(
            title=job.title,
            company=job.company,
            description=job.description,
            required_skills=all_skills,
            min_experience=job.min_experience
        )
        db.add(db_job)
        db.commit()
        db.refresh(db_job)
        logger.info(f"Job created: {db_job.title} (id={db_job.id}, skills={len(all_skills)})")
        return db_job
    except Exception as e:
        logger.error(f"Job creation failed: {e}", exc_info=True)
        raise HTTPException(500, f"Failed to create job: {str(e)}")

@router.get("/", response_model=List[JobOut])
def list_jobs(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Job).order_by(Job.id.desc()).offset(skip).limit(limit).all()

@router.get("/{job_id}", response_model=JobOut)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    return job

@router.delete("/{job_id}")
def delete_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    db.delete(job)
    db.commit()
    logger.info(f"Job deleted: id={job_id}")
    return {"message": "Deleted"}
