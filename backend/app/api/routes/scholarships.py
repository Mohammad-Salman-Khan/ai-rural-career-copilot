from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from typing import Optional
from ...database import get_db
from ...models.user import User
from ...models.scholarship import Scholarship
from ...schemas.scholarship import (
    ScholarshipCreate, ScholarshipUpdate, ScholarshipResponse, EligibilityCheck,
)
from ...core.security import get_current_user, get_current_admin

router = APIRouter()


@router.get("/", response_model=list[ScholarshipResponse])
async def list_scholarships(
    search: str = Query(None),
    category: str = Query(None),
    is_government: bool = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Scholarship).where(Scholarship.is_active == True)

    if search:
        query = query.where(
            or_(
                Scholarship.name.ilike(f"%{search}%"),
                Scholarship.provider.ilike(f"%{search}%"),
                Scholarship.description.ilike(f"%{search}%"),
            )
        )
    if category:
        query = query.where(Scholarship.category == category)
    if is_government is not None:
        query = query.where(Scholarship.is_government == is_government)

    result = await db.execute(query.order_by(Scholarship.application_deadline.asc().nullslast()))
    return [ScholarshipResponse.model_validate(s) for s in result.scalars().all()]


@router.post("/", response_model=ScholarshipResponse, status_code=201)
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


@router.get("/{scholarship_id}", response_model=ScholarshipResponse)
async def get_scholarship(
    scholarship_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Scholarship).where(Scholarship.id == scholarship_id))
    scholarship = result.scalar_one_or_none()
    if not scholarship:
        raise HTTPException(status_code=404, detail="Scholarship not found")
    return ScholarshipResponse.model_validate(scholarship)


@router.post("/check-eligibility", response_model=list[ScholarshipResponse])
async def check_eligibility(
    data: EligibilityCheck,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Scholarship).where(Scholarship.is_active == True)

    if data.min_percentage:
        query = query.where(
            or_(Scholarship.min_percentage.is_(None), Scholarship.min_percentage <= data.percentage)
        )
    if data.family_income:
        query = query.where(
            or_(Scholarship.max_family_income.is_(None), Scholarship.max_family_income >= data.family_income)
        )
    if data.branch:
        query = query.where(
            or_(
                Scholarship.required_branches.is_(None),
                Scholarship.required_branches.ilike(f"%{data.branch}%"),
            )
        )
    if data.year:
        query = query.where(
            or_(Scholarship.required_year.is_(None), Scholarship.required_year == data.year)
        )

    result = await db.execute(query)
    return [ScholarshipResponse.model_validate(s) for s in result.scalars().all()]


@router.put("/{scholarship_id}", response_model=ScholarshipResponse)
async def update_scholarship(
    scholarship_id: int,
    data: ScholarshipUpdate,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Scholarship).where(Scholarship.id == scholarship_id))
    scholarship = result.scalar_one_or_none()
    if not scholarship:
        raise HTTPException(status_code=404, detail="Scholarship not found")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(scholarship, field, value)

    db.add(scholarship)
    await db.flush()
    await db.refresh(scholarship)
    return ScholarshipResponse.model_validate(scholarship)


@router.delete("/{scholarship_id}")
async def delete_scholarship(
    scholarship_id: int,
    current_user: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Scholarship).where(Scholarship.id == scholarship_id))
    scholarship = result.scalar_one_or_none()
    if not scholarship:
        raise HTTPException(status_code=404, detail="Scholarship not found")
    await db.delete(scholarship)
    return {"message": "Scholarship deleted successfully"}
