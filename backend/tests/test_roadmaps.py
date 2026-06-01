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
        "email": "roadmap_test@example.com",
        "username": "roadmapuser",
        "password": "testpass123",
    })
    return response.json()["access_token"]


@pytest.mark.asyncio
async def test_generate_roadmap(client, auth_token):
    response = await client.post("/api/v1/roadmaps/generate", json={
        "branch": "CSE",
        "year_of_study": 2,
        "skills": "Python, JavaScript",
        "interests": "Web Development, AI",
    }, headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 200
    data = response.json()
    assert data["branch"] == "CSE"
    assert data["year_of_study"] == 2
    assert data["roadmap_data"] is not None


@pytest.mark.asyncio
async def test_list_roadmaps(client, auth_token):
    await client.post("/api/v1/roadmaps/generate", json={
        "branch": "IT",
        "year_of_study": 3,
    }, headers={"Authorization": f"Bearer {auth_token}"})

    response = await client.get("/api/v1/roadmaps/", headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 200
    assert len(response.json()) >= 1


@pytest.mark.asyncio
async def test_get_roadmap(client, auth_token):
    create_res = await client.post("/api/v1/roadmaps/generate", json={
        "branch": "ECE",
        "year_of_study": 1,
    }, headers={"Authorization": f"Bearer {auth_token}"})
    roadmap_id = create_res.json()["id"]

    response = await client.get(f"/api/v1/roadmaps/{roadmap_id}", headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_delete_roadmap(client, auth_token):
    create_res = await client.post("/api/v1/roadmaps/generate", json={
        "branch": "ME",
        "year_of_study": 4,
    }, headers={"Authorization": f"Bearer {auth_token}"})
    roadmap_id = create_res.json()["id"]

    response = await client.delete(f"/api/v1/roadmaps/{roadmap_id}", headers={"Authorization": f"Bearer {auth_token}"})
    assert response.status_code == 200
