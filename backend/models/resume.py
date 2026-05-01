from sqlalchemy import Column, Integer, String, Float, Text, JSON, TIMESTAMP
from sqlalchemy.sql import func
from database import Base

class Resume(Base):
    __tablename__ = "resumes"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(200), nullable=False)
    email = Column(String(200))
    phone = Column(String(20))
    file_path = Column(String(500))
    raw_text = Column(Text)
    parsed_skills = Column(JSON)
    education = Column(String(500))
    experience_years = Column(Float, default=0)
    created_at = Column(TIMESTAMP, server_default=func.now())
