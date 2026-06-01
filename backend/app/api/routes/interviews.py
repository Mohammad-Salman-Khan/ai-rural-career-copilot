from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ...database import get_db
from ...models.user import User
from ...models.interview import InterviewSession, InterviewQuestion, InterviewResponse, InterviewMode
from ...schemas.interview import (
    InterviewSessionCreate, InterviewSessionResponse, InterviewQuestionResponse,
    AnswerSubmit, InterviewResponseOut,
)
from ...core.security import get_current_user
from datetime import datetime
import random

router = APIRouter()

_question_bank = {
    "technical": [
        {"question": "Explain the difference between an array and a linked list.", "keywords": ["array", "linked list", "memory", "dynamic", "contiguous"]},
        {"question": "What is object-oriented programming? Explain the four pillars.", "keywords": ["encapsulation", "inheritance", "polymorphism", "abstraction", "oop"]},
        {"question": "Explain REST API and its principles.", "keywords": ["rest", "http", "stateless", "endpoint", "resource"]},
        {"question": "What is the difference between SQL and NoSQL databases?", "keywords": ["sql", "nosql", "relational", "schema", "scalability"]},
        {"question": "Explain the concept of version control and why Git is important.", "keywords": ["git", "version control", "commit", "branch", "merge"]},
    ],
    "behavioral": [
        {"question": "Tell me about a time you worked in a team to achieve a goal.", "keywords": ["team", "collaboration", "goal", "role", "contribution"]},
        {"question": "Describe a challenging problem you solved and how you approached it.", "keywords": ["challenge", "problem", "solution", "approach", "learned"]},
        {"question": "Where do you see yourself in 5 years?", "keywords": ["career", "growth", "goal", "learning", "future"]},
        {"question": "Tell me about a time you failed and what you learned from it.", "keywords": ["failure", "mistake", "learned", "improvement", "reflection"]},
        {"question": "Why should we hire you?", "keywords": ["skills", "value", "passion", "contribute", "growth"]},
    ],
    "hr": [
        {"question": "What are your strengths and weaknesses?", "keywords": ["strength", "weakness", "improvement", "self-aware", "honest"]},
        {"question": "Why do you want to work in this field?", "keywords": ["passion", "interest", "career", "goal", "motivation"]},
        {"question": "How do you handle pressure or stressful situations?", "keywords": ["stress", "pressure", "calm", "organized", "priority"]},
        {"question": "Describe your ideal work environment.", "keywords": ["environment", "culture", "team", "collaborative", "growth"]},
        {"question": "What motivates you to do your best work?", "keywords": ["motivation", "passion", "impact", "learning", "achievement"]},
    ],
}


@router.get("/", response_model=list[InterviewSessionResponse])
async def list_sessions(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(InterviewSession).where(InterviewSession.user_id == current_user.id).order_by(InterviewSession.created_at.desc())
    )
    return [InterviewSessionResponse.model_validate(s) for s in result.scalars().all()]


@router.post("/sessions", response_model=InterviewSessionResponse, status_code=201)
async def create_session(
    data: InterviewSessionCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    session = InterviewSession(
        user_id=current_user.id,
        mode=data.mode,
        role=data.role,
        experience_level=data.experience_level,
    )
    db.add(session)
    await db.flush()
    await db.refresh(session)

    questions = _generate_questions(session.mode, 5)
    for q in questions:
        question = InterviewQuestion(
            session_id=session.id,
            question=q["question"],
            category=q.get("category", "general"),
            difficulty="medium",
            expected_keywords=q.get("keywords", []),
            suggested_answer=q.get("suggested_answer"),
        )
        db.add(question)

    session.total_questions = len(questions)
    db.add(session)
    await db.flush()
    await db.refresh(session)
    return InterviewSessionResponse.model_validate(session)


@router.get("/sessions/{session_id}", response_model=InterviewSessionResponse)
async def get_session(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(InterviewSession).where(InterviewSession.id == session_id, InterviewSession.user_id == current_user.id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return InterviewSessionResponse.model_validate(session)


@router.get("/sessions/{session_id}/questions", response_model=list[InterviewQuestionResponse])
async def get_questions(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(InterviewQuestion).where(
            InterviewQuestion.session_id == session_id,
            InterviewSession.user_id == current_user.id,
        ).join(InterviewSession, InterviewQuestion.session_id == InterviewSession.id)
    )
    questions = result.scalars().all()
    if not questions:
        raise HTTPException(status_code=404, detail="No questions found")
    return [InterviewQuestionResponse.model_validate(q) for q in questions]


@router.post("/sessions/{session_id}/answer", response_model=InterviewResponseOut)
async def submit_answer(
    session_id: int,
    data: AnswerSubmit,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    session_result = await db.execute(
        select(InterviewSession).where(InterviewSession.id == session_id, InterviewSession.user_id == current_user.id)
    )
    session = session_result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    question_result = await db.execute(
        select(InterviewQuestion).where(
            InterviewQuestion.id == data.question_id,
            InterviewQuestion.session_id == session_id,
        )
    )
    question = question_result.scalar_one_or_none()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    score, feedback, matches = _evaluate_answer(data.user_answer, question.expected_keywords or [])

    response = InterviewResponse(
        session_id=session_id,
        question_id=data.question_id,
        user_answer=data.user_answer,
        score=score,
        feedback=feedback,
        keyword_matches=matches,
    )
    db.add(response)

    session.answered_questions = (session.answered_questions or 0) + 1

    if session.answered_questions >= session.total_questions:
        session.is_completed = True
        session.completed_at = datetime.utcnow()
        session.overall_score = await _calculate_overall_score(db, session_id)

    db.add(session)
    await db.flush()
    await db.refresh(response)
    return InterviewResponseOut.model_validate(response)


@router.get("/sessions/{session_id}/results", response_model=dict)
async def get_session_results(
    session_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(InterviewSession).where(InterviewSession.id == session_id, InterviewSession.user_id == current_user.id)
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    responses_result = await db.execute(
        select(InterviewResponse).where(InterviewResponse.session_id == session_id)
    )
    responses = responses_result.scalars().all()

    return {
        "session": InterviewSessionResponse.model_validate(session),
        "responses": [InterviewResponseOut.model_validate(r) for r in responses],
    }


def _generate_questions(mode: str, count: int) -> list:
    questions = []
    if mode == InterviewMode.MOCK.value:
        categories = ["technical", "behavioral", "hr"]
    else:
        categories = ["technical", "behavioral"]

    for cat in categories:
        bank = _question_bank.get(cat, [])
        selected = random.sample(bank, min(len(bank), max(1, count // len(categories))))
        for q in selected:
            questions.append({**q, "category": cat})

    random.shuffle(questions)
    return questions[:count]


def _evaluate_answer(answer: str, expected_keywords: list) -> tuple:
    if not answer:
        return 0, "No answer provided", []

    answer_lower = answer.lower()
    matched_keywords = []
    score = 0

    for keyword in expected_keywords:
        if keyword.lower() in answer_lower:
            matched_keywords.append(keyword)
            score += 20

    score = min(score, 100)
    keyword_feedback = f"Keywords found: {', '.join(matched_keywords)}" if matched_keywords else "No key concepts covered"
    improvement_feedback = "Try to include more specific technical terms and examples." if score < 60 else "Good answer! Consider adding more real-world examples."

    return score, f"{keyword_feedback}. {improvement_feedback}", matched_keywords


async def _calculate_overall_score(db: AsyncSession, session_id: int) -> float:
    result = await db.execute(
        select(InterviewResponse).where(InterviewResponse.session_id == session_id)
    )
    responses = result.scalars().all()
    if not responses:
        return 0
    scores = [r.score or 0 for r in responses]
    return sum(scores) / len(scores)
