from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class RoadmapGenerateRequest(BaseModel):
    branch: str
    year_of_study: int
    skills: Optional[str] = None
    interests: Optional[str] = None


class RoadmapResponse(BaseModel):
    id: int
    user_id: int
    title: Optional[str] = None
    branch: str
    year_of_study: int
    skills: Optional[str] = None
    interests: Optional[str] = None
    roadmap_data: Any
    career_recommendations: Any
    learning_resources: Any
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
