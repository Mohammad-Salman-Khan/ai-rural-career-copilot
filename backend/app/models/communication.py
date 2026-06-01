from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean, Float, JSON
from sqlalchemy.sql import func
from ..database import Base


class DailyChallenge(Base):
    __tablename__ = "daily_challenges"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    challenge_type = Column(String(50), nullable=False)
    prompt = Column(Text, nullable=False)
    user_response = Column(Text, nullable=True)
    score = Column(Float, nullable=True)
    feedback = Column(Text, nullable=True)
    is_completed = Column(Boolean, default=False)
    difficulty = Column(String(20), default="beginner")
    date = Column(DateTime, server_default=func.now())


class VocabularyWord(Base):
    __tablename__ = "vocabulary_words"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    word = Column(String(255), nullable=False)
    definition = Column(Text, nullable=True)
    example_sentence = Column(Text, nullable=True)
    synonyms = Column(Text, nullable=True)
    part_of_speech = Column(String(50), nullable=True)
    is_learned = Column(Boolean, default=False)
    times_reviewed = Column(Integer, default=0)
    added_at = Column(DateTime, server_default=func.now())
    last_reviewed = Column(DateTime, nullable=True)
