from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class ScholarshipCreate(BaseModel):
    name: str
    provider: Optional[str] = None
    description: Optional[str] = None
    eligibility_criteria: Optional[str] = None
    amount: Optional[str] = None
    application_deadline: Optional[date] = None
    apply_url: Optional[str] = None
    category: Optional[str] = None
    min_percentage: Optional[float] = None
    max_family_income: Optional[float] = None
    required_branches: Optional[str] = None
    required_year: Optional[int] = None
    is_government: bool = False


class ScholarshipUpdate(BaseModel):
    name: Optional[str] = None
    provider: Optional[str] = None
    description: Optional[str] = None
    eligibility_criteria: Optional[str] = None
    amount: Optional[str] = None
    application_deadline: Optional[date] = None
    apply_url: Optional[str] = None
    category: Optional[str] = None
    min_percentage: Optional[float] = None
    max_family_income: Optional[float] = None
    required_branches: Optional[str] = None
    required_year: Optional[int] = None
    is_active: Optional[bool] = None
    is_government: Optional[bool] = None


class ScholarshipResponse(BaseModel):
    id: int
    name: str
    provider: Optional[str] = None
    description: Optional[str] = None
    eligibility_criteria: Optional[str] = None
    amount: Optional[str] = None
    application_deadline: Optional[date] = None
    apply_url: Optional[str] = None
    category: Optional[str] = None
    min_percentage: Optional[float] = None
    max_family_income: Optional[float] = None
    required_branches: Optional[str] = None
    required_year: Optional[int] = None
    is_active: bool
    is_government: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class EligibilityCheck(BaseModel):
    percentage: float
    family_income: float
    branch: str
    year: int
