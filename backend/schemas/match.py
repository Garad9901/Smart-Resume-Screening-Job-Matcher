from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class MatchRequest(BaseModel):
    resume_id: int
    job_id: int

class BulkMatchRequest(BaseModel):
    job_id: int

class MatchOut(BaseModel):
    id: int
    resume_id: int
    job_id: int
    similarity_score: float
    matched_skills: Optional[List[str]]
    missing_skills: Optional[List[str]]
    suggestions: Optional[List[str]]
    created_at: datetime

    class Config:
        from_attributes = True

class RankingOut(BaseModel):
    resume_id: int
    candidate_name: str
    similarity_score: float
    matched_skills: List[str]
    missing_skills: List[str]

class GapAnalysisOut(BaseModel):
    match_id: int
    candidate_name: str
    job_title: str
    similarity_score: float
    matched_skills: List[str]
    missing_skills: List[str]
    suggestions: List[str]
    skill_match_percentage: float

class DashboardStats(BaseModel):
    total_resumes: int
    total_jobs: int
    total_matches: int
    avg_similarity: float
    top_skills: List[dict]
