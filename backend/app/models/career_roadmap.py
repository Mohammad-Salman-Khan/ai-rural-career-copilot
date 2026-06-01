from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.sql import func
from ..database import Base


class CareerRoadmap(Base):
    __tablename__ = "career_roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=True)
    branch = Column(String(100), nullable=False)
    year_of_study = Column(Integer, nullable=False)
    skills = Column(Text, nullable=True)
    interests = Column(Text, nullable=True)

    # Roadmap data stored as JSON with monthly milestones
    roadmap_data = Column(JSON, default=dict)
    career_recommendations = Column(JSON, default=list)
    learning_resources = Column(JSON, default=list)

    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
