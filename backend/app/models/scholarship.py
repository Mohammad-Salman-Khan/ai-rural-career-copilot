from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean, Float, Date
from sqlalchemy.sql import func
from ..database import Base


class Scholarship(Base):
    __tablename__ = "scholarships"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    name = Column(String(255), nullable=False)
    provider = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    eligibility_criteria = Column(Text, nullable=True)
    amount = Column(String(100), nullable=True)
    application_deadline = Column(Date, nullable=True)
    apply_url = Column(String(500), nullable=True)
    category = Column(String(100), nullable=True)
    min_percentage = Column(Float, nullable=True)
    max_family_income = Column(Float, nullable=True)
    required_branches = Column(Text, nullable=True)
    required_year = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True)
    is_government = Column(Boolean, default=False)

    created_at = Column(DateTime, server_default=func.now())
