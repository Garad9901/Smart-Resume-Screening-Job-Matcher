from typing import List, Dict
from services.skill_extractor import extract_skills
from services.suggestion_engine import generate_suggestions
from ml.similarity import compute_tfidf_similarity

def match_resume_to_job(resume_text: str, resume_skills: List[str],
                        job_description: str, job_skills: List[str],
                        resume_exp: float, job_min_exp: float) -> Dict:
    resume_skill_set = set(s.lower() for s in resume_skills)
    job_skill_set = set(s.lower() for s in job_skills)

    matched = sorted(list(resume_skill_set & job_skill_set))
    missing = sorted(list(job_skill_set - resume_skill_set))

    tfidf_score = compute_tfidf_similarity(resume_text, job_description)

    skill_score = len(matched) / max(len(job_skill_set), 1)

    exp_score = min(resume_exp / max(job_min_exp, 0.5), 1.0)

    # Weighted combination
    similarity_score = round((tfidf_score * 0.4 + skill_score * 0.45 + exp_score * 0.15) * 100, 2)

    experience_gap = max(job_min_exp - resume_exp, 0)
    suggestions = generate_suggestions(missing, experience_gap)

    return {
        "similarity_score": similarity_score,
        "matched_skills": matched,
        "missing_skills": missing,
        "suggestions": suggestions,
        "tfidf_score": round(tfidf_score * 100, 2),
        "skill_match_score": round(skill_score * 100, 2),
        "experience_score": round(exp_score * 100, 2)
    }
