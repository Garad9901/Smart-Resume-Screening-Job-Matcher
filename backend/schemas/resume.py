from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class ResumeCreate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None

class ResumeOut(BaseModel):
    id: int
    name: str
    email: Optional[str]
    phone: Optional[str]
    file_path: Optional[str]
    parsed_skills: Optional[List[str]]
    education: Optional[str]
    experience_years: float
    created_at: datetime

    class Config:
        from_attributes = True
