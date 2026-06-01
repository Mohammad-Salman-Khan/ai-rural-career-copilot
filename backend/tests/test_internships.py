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
        "email": "intern_test@example.com",
        "username": "internuser",
        "password": "testpass123",
    })
    return response.json()["access_token"]


@pytest.mark.asyncio
async def test_create_internship(client, auth_token):
    response = await client.post("/api/v1/internships/", json={
        "company_name": "Google",
        "role": "SWE Intern",
        "location": "Bangalore",
        "stipend": "₹50,000/mo",
        "duration": "3 months",
        "is_remote": False,
    }, headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 201
    assert response.json()["company_name"] == "Google"


@pytest.mark.asyncio
async def test_list_internships(client, auth_token):
    await client.post("/api/v1/internships/", json={
        "company_name": "Microsoft",
        "role": "Intern",
    }, headers={"Authorization": f"Bearer {auth_token}"})

    response = await client.get("/api/v1/internships/", headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 200
    assert len(response.json()) >= 1


@pytest.mark.asyncio
async def test_create_application(client, auth_token):
    intern_res = await client.post("/api/v1/internships/", json={
        "company_name": "Amazon",
        "role": "SDE Intern",
    }, headers={"Authorization": f"Bearer {auth_token}"})
    intern_id = intern_res.json()["id"]

    response = await client.post("/api/v1/internships/applications", json={
        "internship_id": intern_id,
    }, headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 201


@pytest.mark.asyncio
async def test_update_application(client, auth_token):
    intern_res = await client.post("/api/v1/internships/", json={
        "company_name": "Meta",
        "role": "Intern",
    }, headers={"Authorization": f"Bearer {auth_token}"})
    intern_id = intern_res.json()["id"]

    app_res = await client.post("/api/v1/internships/applications", json={
        "internship_id": intern_id,
    }, headers={"Authorization": f"Bearer {auth_token}"})
    app_id = app_res.json()["id"]

    response = await client.put(f"/api/v1/internships/applications/{app_id}", json={
        "status": "applied",
        "notes": "Applied via portal",
    }, headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 200
    assert response.json()["status"] == "applied"
