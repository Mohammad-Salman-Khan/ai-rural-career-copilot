from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ...database import get_db
from ...models.user import User
from ...models.resume import Resume
from ...schemas.resume import ResumeCreate, ResumeUpdate, ResumeResponse
from ...core.security import get_current_user
import json

router = APIRouter()


@router.get("/", response_model=list[ResumeResponse])
async def list_resumes(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Resume).where(Resume.user_id == current_user.id).order_by(Resume.updated_at.desc()))
    return [ResumeResponse.model_validate(r) for r in result.scalars().all()]


@router.post("/", response_model=ResumeResponse, status_code=201)
async def create_resume(
    data: ResumeCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    resume = Resume(
        user_id=current_user.id,
        title=data.title,
        template_id=data.template_id,
        personal_info=data.personal_info,
        education=data.education,
        experience=data.experience,
        projects=data.projects,
        skills_list=data.skills_list,
        certifications=data.certifications,
        achievements=data.achievements,
    )
    _calculate_ats(resume)
    db.add(resume)
    await db.flush()
    await db.refresh(resume)
    return ResumeResponse.model_validate(resume)


@router.get("/{resume_id}", response_model=ResumeResponse)
async def get_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Resume).where(Resume.id == resume_id, Resume.user_id == current_user.id))
    resume = result.scalar_one_or_none()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return ResumeResponse.model_validate(resume)


@router.put("/{resume_id}", response_model=ResumeResponse)
async def update_resume(
    resume_id: int,
    data: ResumeUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Resume).where(Resume.id == resume_id, Resume.user_id == current_user.id))
    resume = result.scalar_one_or_none()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(resume, field, value)

    _calculate_ats(resume)
    db.add(resume)
    await db.flush()
    await db.refresh(resume)
    return ResumeResponse.model_validate(resume)


@router.delete("/{resume_id}")
async def delete_resume(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Resume).where(Resume.id == resume_id, Resume.user_id == current_user.id))
    resume = result.scalar_one_or_none()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    await db.delete(resume)
    return {"message": "Resume deleted successfully"}


@router.post("/{resume_id}/ats-check")
async def check_ats_score(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Resume).where(Resume.id == resume_id, Resume.user_id == current_user.id))
    resume = result.scalar_one_or_none()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    _calculate_ats(resume)
    db.add(resume)
    await db.flush()
    await db.refresh(resume)
    return {"ats_score": resume.ats_score, "feedback": resume.ats_feedback}


def _calculate_ats(resume: Resume):
    score = 0
    feedback = []

    if resume.personal_info and resume.personal_info.get("email"):
        score += 10
    else:
        feedback.append("Add email to personal info")

    if resume.personal_info and resume.personal_info.get("phone"):
        score += 10
    else:
        feedback.append("Add phone number")

    if resume.education and len(resume.education) > 0:
        score += 15
    else:
        feedback.append("Add education details")

    if resume.experience and len(resume.experience) > 0:
        score += 20
    else:
        feedback.append("Add work experience")

    if resume.projects and len(resume.projects) > 0:
        score += 15
    else:
        feedback.append("Add projects")

    if resume.skills_list and len(resume.skills_list) > 0:
        score += 15
    else:
        feedback.append("Add skills section")

    if resume.certifications and len(resume.certifications) > 0:
        score += 10

    if resume.achievements and len(resume.achievements) > 0:
        score += 5

    resume.ats_score = score
    resume.ats_feedback = "; ".join(feedback) if feedback else "Your resume looks great!"
