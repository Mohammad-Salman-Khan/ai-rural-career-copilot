from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class DailyChallengeResponse(BaseModel):
    id: int
    user_id: int
    challenge_type: str
    prompt: str
    user_response: Optional[str] = None
    score: Optional[float] = None
    feedback: Optional[str] = None
    is_completed: bool
    difficulty: str
    date: datetime

    model_config = {"from_attributes": True}


class ChallengeSubmit(BaseModel):
    challenge_id: int
    user_response: str


class VocabularyCreate(BaseModel):
    word: str
    definition: Optional[str] = None
    example_sentence: Optional[str] = None
    synonyms: Optional[str] = None
    part_of_speech: Optional[str] = None


class VocabularyResponse(BaseModel):
    id: int
    user_id: int
    word: str
    definition: Optional[str] = None
    example_sentence: Optional[str] = None
    synonyms: Optional[str] = None
    part_of_speech: Optional[str] = None
    is_learned: bool
    times_reviewed: int
    added_at: datetime
    last_reviewed: Optional[datetime] = None

    model_config = {"from_attributes": True}


class CommunicationAnalytics(BaseModel):
    total_challenges: int
    completed_challenges: int
    average_score: float
    vocabulary_learned: int
    total_vocabulary: int
    streak_days: int
