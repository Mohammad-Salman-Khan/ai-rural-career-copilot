from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ...database import get_db
from ...models.user import User
from ...models.career_roadmap import CareerRoadmap
from ...schemas.career_roadmap import RoadmapGenerateRequest, RoadmapResponse
from ...core.security import get_current_user
from datetime import datetime, timedelta

router = APIRouter()


@router.get("/", response_model=list[RoadmapResponse])
async def list_roadmaps(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(CareerRoadmap).where(CareerRoadmap.user_id == current_user.id).order_by(CareerRoadmap.created_at.desc())
    )
    return [RoadmapResponse.model_validate(r) for r in result.scalars().all()]


@router.post("/generate", response_model=RoadmapResponse)
async def generate_roadmap(
    data: RoadmapGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    roadmap_data = _generate_roadmap_content(data.branch, data.year_of_study, data.skills, data.interests)

    roadmap = CareerRoadmap(
        user_id=current_user.id,
        title=f"Career Roadmap for {data.branch} - Year {data.year_of_study}",
        branch=data.branch,
        year_of_study=data.year_of_study,
        skills=data.skills,
        interests=data.interests,
        roadmap_data=roadmap_data["roadmap"],
        career_recommendations=roadmap_data["recommendations"],
        learning_resources=roadmap_data["resources"],
    )
    db.add(roadmap)
    await db.flush()
    await db.refresh(roadmap)
    return RoadmapResponse.model_validate(roadmap)


@router.get("/{roadmap_id}", response_model=RoadmapResponse)
async def get_roadmap(
    roadmap_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(CareerRoadmap).where(CareerRoadmap.id == roadmap_id, CareerRoadmap.user_id == current_user.id)
    )
    roadmap = result.scalar_one_or_none()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    return RoadmapResponse.model_validate(roadmap)


@router.delete("/{roadmap_id}")
async def delete_roadmap(
    roadmap_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(CareerRoadmap).where(CareerRoadmap.id == roadmap_id, CareerRoadmap.user_id == current_user.id)
    )
    roadmap = result.scalar_one_or_none()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    await db.delete(roadmap)
    return {"message": "Roadmap deleted successfully"}


def _generate_roadmap_content(branch: str, year: int, skills: str = None, interests: str = None) -> dict:
    roadmap_months = []
    base_date = datetime.now()

    months_data = [
        {
            "month": 1,
            "title": "Foundation Building",
            "focus": "Core concepts and fundamentals",
            "tasks": [
                "Master programming fundamentals (Python/Java)",
                "Learn data structures and algorithms basics",
                "Build your first mini project",
                "Join online tech communities"
            ]
        },
        {
            "month": 2,
            "title": "Skill Deepening",
            "focus": "Advanced concepts in chosen domain",
            "tasks": [
                "Deep dive into domain-specific technologies",
                "Work on intermediate projects",
                "Start competitive programming",
                "Build LinkedIn profile"
            ]
        },
        {
            "month": 3,
            "title": "Project Building",
            "focus": "Hands-on project development",
            "tasks": [
                "Build 2-3 substantial projects",
                "Learn version control (Git/GitHub)",
                "Start technical blog",
                "Prepare for internships"
            ]
        },
        {
            "month": 4,
            "title": "Internship Preparation",
            "focus": "Industry readiness",
            "tasks": [
                "Apply for internships",
                "Practice aptitude tests",
                "Build resume with projects",
                "Network on LinkedIn"
            ]
        },
        {
            "month": 5,
            "title": "Advanced Learning",
            "focus": "Specialization and depth",
            "tasks": [
                "Learn industry frameworks and tools",
                "Contribute to open source",
                "Take online certifications",
                "Mock interviews practice"
            ]
        },
        {
            "month": 6,
            "title": "Career Launch",
            "focus": "Final preparation and applications",
            "tasks": [
                "Finalize resume and portfolio",
                "Apply to full-time/internship roles",
                "Attend career fairs",
                "Final interview preparation"
            ]
        }
    ]

    start_date = base_date
    for m in months_data:
        m["start_date"] = start_date.strftime("%Y-%m-%d")
        m["end_date"] = (start_date + timedelta(days=30)).strftime("%Y-%m-%d")
        roadmap_months.append(m)
        start_date += timedelta(days=30)

    branch_recommendations = {
        "cse": ["Software Engineer", "Data Scientist", "Full Stack Developer", "AI/ML Engineer"],
        "it": ["Software Developer", "Cloud Architect", "DevOps Engineer", "Cybersecurity Analyst"],
        "ece": ["Embedded Systems Engineer", "VLSI Design Engineer", "IoT Developer", "Network Engineer"],
        "mech": ["Mechanical Design Engineer", "Automation Engineer", "Aerospace Engineer", "Automotive Engineer"],
        "civil": ["Structural Engineer", "Project Manager", "Urban Planner", "Construction Engineer"],
        "electrical": ["Power Systems Engineer", "Control Systems Engineer", "Renewable Energy Engineer", "Electrical Design Engineer"],
    }

    recs = branch_recommendations.get(branch.lower().replace(" ", ""), ["Software Developer", "Data Analyst", "Product Manager", "Technical Consultant"])

    resources = [
        {"name": "NPTEL Courses", "url": "https://nptel.ac.in/", "type": "free"},
        {"name": "Coursera Career Guides", "url": "https://coursera.org", "type": "paid"},
        {"name": "LinkedIn Learning", "url": "https://linkedin.com/learning", "type": "paid"},
        {"name": "GitHub Student Developer Pack", "url": "https://education.github.com/pack", "type": "free"},
        {"name": "Google Career Certificates", "url": "https://grow.google/certificates/", "type": "paid"},
        {"name": "Microsoft Learn", "url": "https://learn.microsoft.com", "type": "free"},
    ]

    return {
        "roadmap": roadmap_months,
        "recommendations": [{"title": r, "match_score": 85 + (i * 5) % 15} for i, r in enumerate(recs)],
        "resources": resources,
        "summary": f"Personalized 6-month roadmap for {branch} student (Year {year}) focusing on {skills or 'core skills'} with interests in {interests or 'technology'}."
    }
