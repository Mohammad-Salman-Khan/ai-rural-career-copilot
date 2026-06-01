from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from datetime import datetime, timedelta
from ...database import get_db
from ...models.user import User
from ...models.communication import DailyChallenge, VocabularyWord
from ...schemas.communication import (
    DailyChallengeResponse, ChallengeSubmit, VocabularyCreate, VocabularyResponse, CommunicationAnalytics,
)
from ...core.security import get_current_user
import random

router = APIRouter()

_challenge_templates = {
    "speaking": [
        "Describe your favorite technology in 2 minutes.",
        "Explain a complex topic you learned recently to a 5-year-old.",
        "Give a 1-minute pitch about yourself for a job interview.",
        "Describe a project you worked on in detail.",
        "Explain why communication skills are important for engineers.",
    ],
    "writing": [
        "Write a professional email applying for an internship.",
        "Write a LinkedIn post about a recent achievement.",
        "Draft a cover letter for your dream company.",
        "Write a thank-you note after an interview.",
        "Summarize a technical article in 3 paragraphs.",
    ],
    "vocabulary": [
        "Use the word 'initiative' in a professional context.",
        "Write 3 sentences using 'collaborate' in different contexts.",
        "Explain the difference between 'affect' and 'effect' with examples.",
        "Use 5 power verbs in a paragraph about your skills.",
        "Write a sentence for each: articulate, demonstrate, implement, optimize, innovate.",
    ],
}


@router.get("/challenges", response_model=list[DailyChallengeResponse])
async def get_challenges(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(DailyChallenge).where(DailyChallenge.user_id == current_user.id).order_by(DailyChallenge.date.desc())
    )
    return [DailyChallengeResponse.model_validate(c) for c in result.scalars().all()]


@router.post("/challenges/generate", response_model=DailyChallengeResponse)
async def generate_challenge(
    challenge_type: str = "speaking",
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    prompts = _challenge_templates.get(challenge_type, _challenge_templates["speaking"])
    prompt = random.choice(prompts)

    challenge = DailyChallenge(
        user_id=current_user.id,
        challenge_type=challenge_type,
        prompt=prompt,
        difficulty="beginner",
    )
    db.add(challenge)
    await db.flush()
    await db.refresh(challenge)
    return DailyChallengeResponse.model_validate(challenge)


@router.post("/challenges/submit", response_model=DailyChallengeResponse)
async def submit_challenge(
    data: ChallengeSubmit,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(DailyChallenge).where(
            DailyChallenge.id == data.challenge_id,
            DailyChallenge.user_id == current_user.id,
        )
    )
    challenge = result.scalar_one_or_none()
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found")

    challenge.user_response = data.user_response
    challenge.is_completed = True
    challenge.score = _score_response(data.user_response, challenge.prompt)
    challenge.feedback = _generate_feedback(challenge.score)

    db.add(challenge)
    await db.flush()
    await db.refresh(challenge)
    return DailyChallengeResponse.model_validate(challenge)


@router.get("/vocabulary", response_model=list[VocabularyResponse])
async def get_vocabulary(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(VocabularyWord).where(VocabularyWord.user_id == current_user.id).order_by(VocabularyWord.added_at.desc())
    )
    return [VocabularyResponse.model_validate(v) for v in result.scalars().all()]


@router.post("/vocabulary", response_model=VocabularyResponse, status_code=201)
async def add_vocabulary(
    data: VocabularyCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    word = VocabularyWord(
        user_id=current_user.id,
        **data.model_dump(),
    )
    db.add(word)
    await db.flush()
    await db.refresh(word)
    return VocabularyResponse.model_validate(word)


@router.put("/vocabulary/{word_id}/learned", response_model=VocabularyResponse)
async def mark_word_learned(
    word_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(VocabularyWord).where(VocabularyWord.id == word_id, VocabularyWord.user_id == current_user.id)
    )
    word = result.scalar_one_or_none()
    if not word:
        raise HTTPException(status_code=404, detail="Word not found")

    word.is_learned = True
    word.last_reviewed = datetime.utcnow()
    word.times_reviewed = (word.times_reviewed or 0) + 1
    db.add(word)
    await db.flush()
    await db.refresh(word)
    return VocabularyResponse.model_validate(word)


@router.get("/analytics", response_model=CommunicationAnalytics)
async def get_analytics(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    total = await db.execute(
        select(func.count(DailyChallenge.id)).where(DailyChallenge.user_id == current_user.id)
    )
    total_challenges = total.scalar() or 0

    completed = await db.execute(
        select(func.count(DailyChallenge.id)).where(
            and_(DailyChallenge.user_id == current_user.id, DailyChallenge.is_completed == True)
        )
    )
    completed_challenges = completed.scalar() or 0

    avg_score = await db.execute(
        select(func.avg(DailyChallenge.score)).where(
            and_(DailyChallenge.user_id == current_user.id, DailyChallenge.is_completed == True)
        )
    )
    average_score = avg_score.scalar() or 0

    vocab_total = await db.execute(
        select(func.count(VocabularyWord.id)).where(VocabularyWord.user_id == current_user.id)
    )
    total_vocab = vocab_total.scalar() or 0

    vocab_learned = await db.execute(
        select(func.count(VocabularyWord.id)).where(
            and_(VocabularyWord.user_id == current_user.id, VocabularyWord.is_learned == True)
        )
    )
    learned_vocab = vocab_learned.scalar() or 0

    return CommunicationAnalytics(
        total_challenges=total_challenges,
        completed_challenges=completed_challenges,
        average_score=round(average_score, 1),
        vocabulary_learned=learned_vocab,
        total_vocabulary=total_vocab,
        streak_days=completed_challenges,
    )


def _score_response(response: str, prompt: str) -> float:
    length = len(response.split())
    if length < 10:
        return 30
    if length < 30:
        return 60
    if length < 60:
        return 80
    return 95


def _generate_feedback(score: float) -> str:
    if score < 40:
        return "Try to write more detailed responses. Aim for at least 50 words."
    if score < 60:
        return "Good start! Try to expand your ideas with more examples and details."
    if score < 80:
        return "Great response! You're doing well. Try to structure your thoughts more clearly."
    return "Excellent! Your response is well-thought-out and comprehensive."
