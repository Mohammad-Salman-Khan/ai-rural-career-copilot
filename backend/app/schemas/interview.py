from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class InterviewSessionCreate(BaseModel):
    mode: str = "practice"
    role: Optional[str] = None
    experience_level: Optional[str] = None


class QuestionResponse(BaseModel):
    question: str
    category: Optional[str] = None
    difficulty: str = "medium"


class AnswerSubmit(BaseModel):
    question_id: int
    user_answer: str


class InterviewSessionResponse(BaseModel):
    id: int
    user_id: int
    mode: str
    role: Optional[str] = None
    experience_level: Optional[str] = None
    total_questions: int
    answered_questions: int
    overall_score: Optional[float] = None
    feedback: Optional[str] = None
    is_completed: bool
    created_at: datetime
    completed_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class InterviewQuestionResponse(BaseModel):
    id: int
    session_id: int
    question: str
    category: Optional[str] = None
    difficulty: str

    model_config = {"from_attributes": True}


class InterviewResponseOut(BaseModel):
    id: int
    session_id: int
    question_id: int
    user_answer: Optional[str] = None
    score: Optional[float] = None
    feedback: Optional[str] = None
    keyword_matches: Any

    model_config = {"from_attributes": True}
