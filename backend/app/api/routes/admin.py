from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, case
from typing import Optional
from ...database import get_db
from ...models.user import User
from ...models.resume import Resume
from ...models.interview import InterviewSession
from ...models.internship import Internship
from ...models.scholarship import Scholarship
from ...schemas.admin import UserAdminResponse, DashboardAnalytics
from ...schemas.scholarship import ScholarshipCreate, ScholarshipResponse
from ...core.security import get_current_admin

router = APIRouter()


@router.get("/dashboard", response_model=DashboardAnalytics)
async def get_dashboard(
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    total_users_result = await db.execute(select(func.count(User.id)))
    total_users = total_users_result.scalar() or 0

    active_users_result = await db.execute(select(func.count(User.id)).where(User.is_active == True))
    active_users = active_users_result.scalar() or 0

    total_resumes_result = await db.execute(select(func.count(Resume.id)))
    total_resumes = total_resumes_result.scalar() or 0

    total_interviews_result = await db.execute(select(func.count(InterviewSession.id)))
    total_interviews = total_interviews_result.scalar() or 0

    total_internships_result = await db.execute(select(func.count(Internship.id)))
    total_internships = total_internships_result.scalar() or 0

    recent_users_result = await db.execute(
        select(User).order_by(User.created_at.desc()).limit(10)
    )
    recent_users = [UserAdminResponse.model_validate(u) for u in recent_users_result.scalars().all()]

    users_by_branch_result = await db.execute(
        select(User.branch, func.count(User.id)).where(User.branch.isnot(None)).group_by(User.branch)
    )
    users_by_branch = {branch: count for branch, count in users_by_branch_result.all()}

    users_by_year_result = await db.execute(
        select(User.year_of_study, func.count(User.id)).where(User.year_of_study.isnot(None)).group_by(User.year_of_study)
    )
    users_by_year = {str(year): count for year, count in users_by_year_result.all()}

    return DashboardAnalytics(
        total_users=total_users,
        active_users=active_users,
        total_resumes=total_resumes,
        total_interviews=total_interviews,
        total_internships=total_internships,
        users_by_branch=users_by_branch,
        users_by_year=users_by_year,
        recent_signups=recent_users,
    )


@router.get("/users", response_model=list[UserAdminResponse])
async def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).offset(skip).limit(limit).order_by(User.created_at.desc()))
    return [UserAdminResponse.model_validate(u) for u in result.scalars().all()]


@router.put("/users/{user_id}/toggle-status")
async def toggle_user_status(
    user_id: int,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.add(user)
    return {"message": f"User {'activated' if user.is_active else 'deactivated'} successfully"}


@router.post("/scholarships", response_model=ScholarshipResponse, status_code=201)
async def create_scholarship(
    data: ScholarshipCreate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    scholarship = Scholarship(**data.model_dump())
    db.add(scholarship)
    await db.flush()
    await db.refresh(scholarship)
    return ScholarshipResponse.model_validate(scholarship)
