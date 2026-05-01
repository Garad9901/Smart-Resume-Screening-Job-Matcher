from sqlalchemy import Column, Integer, String, Float, JSON, TIMESTAMP, ForeignKey
from sqlalchemy.sql import func
from database import Base

class MatchResult(Base):
    __tablename__ = "match_results"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    resume_id = Column(Integer, ForeignKey("resumes.id", ondelete="CASCADE"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id", ondelete="CASCADE"), nullable=False)
    similarity_score = Column(Float, nullable=False)
    matched_skills = Column(JSON)
    missing_skills = Column(JSON)
    suggestions = Column(JSON)
    created_at = Column(TIMESTAMP, server_default=func.now())

class SkillMaster(Base):
    __tablename__ = "skills_master"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    skill_name = Column(String(100), unique=True, nullable=False)
    category = Column(String(50))
