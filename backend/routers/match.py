import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models.resume import Resume
from models.job import Job
from models.match import MatchResult
from schemas.match import MatchRequest, BulkMatchRequest, MatchOut, RankingOut, GapAnalysisOut, DashboardStats
from services.job_matcher import match_resume_to_job
from typing import List

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/match", tags=["Matching"])

@router.post("/resume-job", response_model=MatchOut)
def match_single(req: MatchRequest, db: Session = Depends(get_db)):
    resume = db.query(Resume).filter(Resume.id == req.resume_id).first()
    job = db.query(Job).filter(Job.id == req.job_id).first()
    if not resume:
        raise HTTPException(404, "Resume not found")
    if not job:
        raise HTTPException(404, "Job not found")

    try:
        result = match_resume_to_job(
            resume.raw_text or "", resume.parsed_skills or [],
            job.description, job.required_skills or [],
            resume.experience_years or 0, job.min_experience or 0
        )

        existing = db.query(MatchResult).filter(
            MatchResult.resume_id == req.resume_id,
            MatchResult.job_id == req.job_id
        ).first()

        if existing:
            existing.similarity_score = result["similarity_score"]
            existing.matched_skills = result["matched_skills"]
            existing.missing_skills = result["missing_skills"]
            existing.suggestions = result["suggestions"]
        else:
            existing = MatchResult(
                resume_id=req.resume_id, job_id=req.job_id,
                similarity_score=result["similarity_score"],
                matched_skills=result["matched_skills"],
                missing_skills=result["missing_skills"],
                suggestions=result["suggestions"]
            )
            db.add(existing)

        db.commit()
        db.refresh(existing)
        logger.info(f"Match: resume={req.resume_id} job={req.job_id} score={result['similarity_score']}")
        return existing
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Matching failed: {e}", exc_info=True)
        raise HTTPException(500, f"Matching error: {str(e)}")

@router.post("/bulk", response_model=List[MatchOut])
def match_bulk(req: BulkMatchRequest, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.id == req.job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")

    resumes = db.query(Resume).all()
    if not resumes:
        raise HTTPException(404, "No resumes found")

    results = []
    for resume in resumes:
        try:
            match_req = MatchRequest(resume_id=resume.id, job_id=req.job_id)
            result = match_single(match_req, db)
            results.append(result)
        except Exception as e:
            logger.warning(f"Bulk match skipped resume {resume.id}: {e}")

    results.sort(key=lambda x: x.similarity_score, reverse=True)
    logger.info(f"Bulk match: job={req.job_id}, matched={len(results)} resumes")
    return results

@router.get("/rankings/{job_id}", response_model=List[RankingOut])
def get_rankings(job_id: int, db: Session = Depends(get_db)):
    matches = db.query(MatchResult).filter(MatchResult.job_id == job_id)\
        .order_by(MatchResult.similarity_score.desc()).all()

    rankings = []
    for m in matches:
        resume = db.query(Resume).filter(Resume.id == m.resume_id).first()
        rankings.append(RankingOut(
            resume_id=m.resume_id,
            candidate_name=resume.name if resume else "Unknown",
            similarity_score=m.similarity_score,
            matched_skills=m.matched_skills or [],
            missing_skills=m.missing_skills or []
        ))
    return rankings

@router.get("/gap-analysis/{match_id}", response_model=GapAnalysisOut)
def gap_analysis(match_id: int, db: Session = Depends(get_db)):
    match = db.query(MatchResult).filter(MatchResult.id == match_id).first()
    if not match:
        raise HTTPException(404, "Match not found")

    resume = db.query(Resume).filter(Resume.id == match.resume_id).first()
    job = db.query(Job).filter(Job.id == match.job_id).first()

    matched = match.matched_skills or []
    missing = match.missing_skills or []
    total = len(matched) + len(missing)

    return GapAnalysisOut(
        match_id=match.id,
        candidate_name=resume.name if resume else "Unknown",
        job_title=job.title if job else "Unknown",
        similarity_score=match.similarity_score,
        matched_skills=matched,
        missing_skills=missing,
        suggestions=match.suggestions or [],
        skill_match_percentage=round((len(matched) / max(total, 1)) * 100, 2)
    )

@router.get("/dashboard/stats", response_model=DashboardStats)
def dashboard_stats(db: Session = Depends(get_db)):
    total_resumes = db.query(func.count(Resume.id)).scalar() or 0
    total_jobs = db.query(func.count(Job.id)).scalar() or 0
    total_matches = db.query(func.count(MatchResult.id)).scalar() or 0
    avg_sim = db.query(func.avg(MatchResult.similarity_score)).scalar() or 0

    resumes = db.query(Resume).all()
    skill_count = {}
    for r in resumes:
        for s in (r.parsed_skills or []):
            skill_count[s] = skill_count.get(s, 0) + 1

    top_skills = sorted(skill_count.items(), key=lambda x: x[1], reverse=True)[:10]
    top_skills_list = [{"skill": s, "count": c} for s, c in top_skills]

    return DashboardStats(
        total_resumes=total_resumes,
        total_jobs=total_jobs,
        total_matches=total_matches,
        avg_similarity=round(float(avg_sim), 2),
        top_skills=top_skills_list
    )
