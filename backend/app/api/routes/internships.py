from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from ...database import get_db
from ...models.user import User
from ...models.internship import Internship, InternshipApplication, ApplicationStatus
from ...schemas.internship import (
    InternshipCreate, InternshipUpdate, InternshipResponse,
    ApplicationCreate, ApplicationUpdate, ApplicationResponse,
)
from ...core.security import get_current_user

router = APIRouter()


@router.get("/", response_model=list[InternshipResponse])
async def list_internships(
    search: str = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Internship).where(Internship.user_id == current_user.id, Internship.is_active == True)

    if search:
        query = query.where(
            or_(
                Internship.company_name.ilike(f"%{search}%"),
                Internship.role.ilike(f"%{search}%"),
                Internship.tags.ilike(f"%{search}%"),
            )
        )

    result = await db.execute(query.order_by(Internship.created_at.desc()))
    return [InternshipResponse.model_validate(r) for r in result.scalars().all()]


@router.post("/", response_model=InternshipResponse, status_code=201)
async def create_internship(
    data: InternshipCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    internship = Internship(
        user_id=current_user.id,
        **data.model_dump(),
    )
    db.add(internship)
    await db.flush()
    await db.refresh(internship)
    return InternshipResponse.model_validate(internship)


@router.get("/applications", response_model=list[ApplicationResponse])
async def list_applications(
    status_filter: str = Query(None, alias="status"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(InternshipApplication).where(InternshipApplication.user_id == current_user.id)

    if status_filter:
        query = query.where(InternshipApplication.status == status_filter)

    result = await db.execute(query.order_by(InternshipApplication.updated_at.desc()))
    applications = result.scalars().all()

    response = []
    for app in applications:
        app_resp = ApplicationResponse.model_validate(app)
        internship_result = await db.execute(select(Internship).where(Internship.id == app.internship_id))
        internship = internship_result.scalar_one_or_none()
        if internship:
            app_resp.internship = InternshipResponse.model_validate(internship)
        response.append(app_resp)

    return response


@router.post("/applications", response_model=ApplicationResponse, status_code=201)
async def create_application(
    data: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    internship = await db.execute(select(Internship).where(Internship.id == data.internship_id))
    if not internship.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Internship not found")

    existing = await db.execute(
        select(InternshipApplication).where(
            InternshipApplication.user_id == current_user.id,
            InternshipApplication.internship_id == data.internship_id,
        )
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Already applied to this internship")

    application = InternshipApplication(
        user_id=current_user.id,
        internship_id=data.internship_id,
        notes=data.notes,
    )
    db.add(application)
    await db.flush()
    await db.refresh(application)

    app_resp = ApplicationResponse.model_validate(application)
    internship_result = await db.execute(select(Internship).where(Internship.id == application.internship_id))
    internship_obj = internship_result.scalar_one_or_none()
    if internship_obj:
        app_resp.internship = InternshipResponse.model_validate(internship_obj)

    return app_resp


@router.put("/applications/{application_id}", response_model=ApplicationResponse)
async def update_application(
    application_id: int,
    data: ApplicationUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(InternshipApplication).where(
            InternshipApplication.id == application_id,
            InternshipApplication.user_id == current_user.id,
        )
    )
    application = result.scalar_one_or_none()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(application, field, value)

    db.add(application)
    await db.flush()
    await db.refresh(application)

    app_resp = ApplicationResponse.model_validate(application)
    internship_result = await db.execute(select(Internship).where(Internship.id == application.internship_id))
    internship_obj = internship_result.scalar_one_or_none()
    if internship_obj:
        app_resp.internship = InternshipResponse.model_validate(internship_obj)

    return app_resp


@router.delete("/{internship_id}")
async def delete_internship(
    internship_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Internship).where(Internship.id == internship_id, Internship.user_id == current_user.id)
    )
    internship = result.scalar_one_or_none()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
    await db.delete(internship)
    return {"message": "Internship deleted successfully"}
