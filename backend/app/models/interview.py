from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON, Float, Boolean, Enum as SAEnum
from sqlalchemy.sql import func
import enum
from ..database import Base


class InterviewMode(str, enum.Enum):
    PRACTICE = "practice"
    MOCK = "mock"


class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    mode = Column(SAEnum(InterviewMode, create_constraint=False), default=InterviewMode.PRACTICE)
    role = Column(String(255), nullable=True)
    experience_level = Column(String(50), nullable=True)
    total_questions = Column(Integer, default=0)
    answered_questions = Column(Integer, default=0)
    overall_score = Column(Float, nullable=True)
    feedback = Column(Text, nullable=True)
    is_completed = Column(Boolean, default=False)

    created_at = Column(DateTime, server_default=func.now())
    completed_at = Column(DateTime, nullable=True)


class InterviewQuestion(Base):
    __tablename__ = "interview_questions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"), nullable=False)
    question = Column(Text, nullable=False)
    category = Column(String(100), nullable=True)
    difficulty = Column(String(50), default="medium")
    expected_keywords = Column(JSON, default=list)
    suggested_answer = Column(Text, nullable=True)


class InterviewResponse(Base):
    __tablename__ = "interview_responses"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"), nullable=False)
    question_id = Column(Integer, ForeignKey("interview_questions.id"), nullable=False)
    user_answer = Column(Text, nullable=True)
    score = Column(Float, nullable=True)
    feedback = Column(Text, nullable=True)
    keyword_matches = Column(JSON, default=list)
    created_at = Column(DateTime, server_default=func.now())
