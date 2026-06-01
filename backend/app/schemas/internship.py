from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class InternshipCreate(BaseModel):
    company_name: str
    role: str
    description: Optional[str] = None
    location: Optional[str] = None
    is_remote: bool = False
    stipend: Optional[str] = None
    duration: Optional[str] = None
    apply_url: Optional[str] = None
    deadline: Optional[datetime] = None
    tags: Optional[str] = None


class InternshipUpdate(BaseModel):
    company_name: Optional[str] = None
    role: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    is_remote: Optional[bool] = None
    stipend: Optional[str] = None
    duration: Optional[str] = None
    apply_url: Optional[str] = None
    deadline: Optional[datetime] = None
    tags: Optional[str] = None
    is_active: Optional[bool] = None


class InternshipResponse(BaseModel):
    id: int
    user_id: int
    company_name: str
    role: str
    description: Optional[str] = None
    location: Optional[str] = None
    is_remote: bool
    stipend: Optional[str] = None
    duration: Optional[str] = None
    apply_url: Optional[str] = None
    deadline: Optional[datetime] = None
    tags: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ApplicationCreate(BaseModel):
    internship_id: int
    notes: Optional[str] = None


class ApplicationUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None
    applied_date: Optional[datetime] = None
    interview_date: Optional[datetime] = None
    feedback: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: int
    user_id: int
    internship_id: int
    status: str
    notes: Optional[str] = None
    applied_date: Optional[datetime] = None
    interview_date: Optional[datetime] = None
    feedback: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    internship: Optional[InternshipResponse] = None

    model_config = {"from_attributes": True}
