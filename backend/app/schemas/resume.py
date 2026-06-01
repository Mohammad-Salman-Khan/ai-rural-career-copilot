from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class ResumeSection(BaseModel):
    personal_info: dict = {}
    education: list = []
    experience: list = []
    projects: list = []
    skills_list: list = []
    certifications: list = []
    achievements: list = []


class ResumeCreate(BaseModel):
    title: str = "My Resume"
    template_id: str = "modern"
    personal_info: dict = {}
    education: list = []
    experience: list = []
    projects: list = []
    skills_list: list = []
    certifications: list = []
    achievements: list = []


class ResumeUpdate(BaseModel):
    title: Optional[str] = None
    template_id: Optional[str] = None
    personal_info: Optional[dict] = None
    education: Optional[list] = None
    experience: Optional[list] = None
    projects: Optional[list] = None
    skills_list: Optional[list] = None
    certifications: Optional[list] = None
    achievements: Optional[list] = None


class ResumeResponse(BaseModel):
    id: int
    user_id: int
    title: str
    template_id: str
    personal_info: Any
    education: Any
    experience: Any
    projects: Any
    skills_list: Any
    certifications: Any
    achievements: Any
    ats_score: int
    ats_feedback: Optional[str] = None
    is_default: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
