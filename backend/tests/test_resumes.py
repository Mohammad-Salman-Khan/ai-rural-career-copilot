import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.database import get_db
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
import pytest_asyncio

TEST_DATABASE_URL = "sqlite+aiosqlite:///./test.db"


@pytest_asyncio.fixture
async def test_engine():
    engine = create_async_engine(TEST_DATABASE_URL, echo=True)
    async with engine.begin() as conn:
        from app.database import Base
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        from app.database import Base
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()


@pytest_asyncio.fixture
async def test_session(test_engine):
    session = async_sessionmaker(test_engine, expire_on_commit=False)()
    try:
        yield session
    finally:
        await session.close()


@pytest_asyncio.fixture
async def client(test_session):
    async def override_get_db():
        yield test_session

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()


@pytest_asyncio.fixture
async def auth_token(client):
    response = await client.post("/api/v1/auth/signup", json={
        "email": "resume_test@example.com",
        "username": "resumeuser",
        "password": "testpass123",
    })
    return response.json()["access_token"]


@pytest.mark.asyncio
async def test_create_resume(client, auth_token):
    response = await client.post("/api/v1/resumes/", json={
        "title": "My Test Resume",
        "template_id": "modern",
        "personal_info": {"full_name": "Test User", "email": "test@example.com"},
        "education": [{"institution": "Test University", "degree": "B.Tech"}],
        "skills_list": ["Python", "React"],
    }, headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "My Test Resume"
    assert data["ats_score"] >= 0


@pytest.mark.asyncio
async def test_list_resumes(client, auth_token):
    await client.post("/api/v1/resumes/", json={
        "title": "Resume 1",
        "personal_info": {"email": "a@b.com"},
    }, headers={"Authorization": f"Bearer {auth_token}"})

    response = await client.get("/api/v1/resumes/", headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 200
    assert len(response.json()) >= 1


@pytest.mark.asyncio
async def test_ats_check(client, auth_token):
    create_res = await client.post("/api/v1/resumes/", json={
        "title": "ATS Test",
        "personal_info": {"full_name": "Test", "email": "t@t.com", "phone": "1234567890"},
        "education": [{"institution": "U", "degree": "BTech"}],
        "experience": [{"company": "C", "role": "Dev"}],
        "projects": [{"name": "P", "description": "D"}],
        "skills_list": ["Python"],
        "certifications": ["AWS"],
        "achievements": ["Award"],
    }, headers={"Authorization": f"Bearer {auth_token}"})
    resume_id = create_res.json()["id"]

    response = await client.post(f"/api/v1/resumes/{resume_id}/ats-check", headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 200
    assert response.json()["ats_score"] >= 85


@pytest.mark.asyncio
async def test_delete_resume(client, auth_token):
    create_res = await client.post("/api/v1/resumes/", json={
        "title": "Delete Me",
    }, headers={"Authorization": f"Bearer {auth_token}"})
    resume_id = create_res.json()["id"]

    response = await client.delete(f"/api/v1/resumes/{resume_id}", headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 200
