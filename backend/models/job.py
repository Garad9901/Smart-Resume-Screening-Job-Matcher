from sqlalchemy import Column, Integer, String, Float, Text, JSON, TIMESTAMP
from sqlalchemy.sql import func
from database import Base

class Job(Base):
    __tablename__ = "jobs"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(300), nullable=False)
    company = Column(String(200))
    description = Column(Text, nullable=False)
    required_skills = Column(JSON)
    min_experience = Column(Float, default=0)
    created_at = Column(TIMESTAMP, server_default=func.now())
