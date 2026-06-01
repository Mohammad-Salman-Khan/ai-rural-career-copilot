from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class UserAdminResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: Optional[str] = None
    role: str
    is_active: bool
    is_verified: bool
    college_name: Optional[str] = None
    branch: Optional[str] = None
    year_of_study: Optional[int] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class DashboardAnalytics(BaseModel):
    total_users: int
    active_users: int
    total_resumes: int
    total_interviews: int
    total_internships: int
    users_by_branch: Any
    users_by_year: Any
    recent_signups: list
