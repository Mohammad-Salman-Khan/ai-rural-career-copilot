from fastapi import APIRouter
from .routes import auth, resumes, roadmaps, internships, interviews, communication, scholarships, admin, users

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(resumes.router, prefix="/resumes", tags=["Resumes"])
api_router.include_router(roadmaps.router, prefix="/roadmaps", tags=["Career Roadmaps"])
api_router.include_router(internships.router, prefix="/internships", tags=["Internships"])
api_router.include_router(interviews.router, prefix="/interviews", tags=["Interview Coach"])
api_router.include_router(communication.router, prefix="/communication", tags=["Communication Skills"])
api_router.include_router(scholarships.router, prefix="/scholarships", tags=["Scholarships"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin"])
