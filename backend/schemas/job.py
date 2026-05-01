from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class JobCreate(BaseModel):
    title: str
    company: Optional[str] = None
    description: str
    required_skills: List[str]
    min_experience: float = 0

class JobOut(BaseModel):
    id: int
    title: str
    company: Optional[str]
    description: str
    required_skills: Optional[List[str]]
    min_experience: float
    created_at: datetime

    class Config:
        from_attributes = True
