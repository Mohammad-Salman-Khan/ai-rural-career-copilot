import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.database import get_db, init_db, get_engine
from app.models.user import User
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlalchemy.orm import sessionmaker
from sqlalchemy import select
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


@pytest.mark.asyncio
async def test_signup(client):
    response = await client.post("/api/v1/auth/signup", json={
        "email": "test@example.com",
        "username": "testuser",
        "password": "testpass123",
        "full_name": "Test User",
    })
    assert response.status_code == 201
    data = response.json()
    assert data["access_token"] is not None
    assert data["user"]["email"] == "test@example.com"
    assert data["user"]["username"] == "testuser"


@pytest.mark.asyncio
async def test_signup_duplicate(client):
    await client.post("/api/v1/auth/signup", json={
        "email": "dupe@example.com",
        "username": "dupeuser",
        "password": "testpass123",
    })
    response = await client.post("/api/v1/auth/signup", json={
        "email": "dupe@example.com",
        "username": "dupeuser",
        "password": "testpass123",
    })
    assert response.status_code == 409


@pytest.mark.asyncio
async def test_login(client):
    await client.post("/api/v1/auth/signup", json={
        "email": "login@example.com",
        "username": "loginuser",
        "password": "testpass123",
    })
    response = await client.post("/api/v1/auth/login", json={
        "email": "login@example.com",
        "password": "testpass123",
    })
    assert response.status_code == 200
    data = response.json()
    assert data["access_token"] is not None


@pytest.mark.asyncio
async def test_login_invalid(client):
    response = await client.post("/api/v1/auth/login", json={
        "email": "nonexist@example.com",
        "password": "wrongpass",
    })
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_get_me(client):
    signup_res = await client.post("/api/v1/auth/signup", json={
        "email": "me@example.com",
        "username": "meuser",
        "password": "testpass123",
    })
    token = signup_res.json()["access_token"]

    response = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json()["email"] == "me@example.com"


@pytest.mark.asyncio
async def test_update_profile(client):
    signup_res = await client.post("/api/v1/auth/signup", json={
        "email": "profile@example.com",
        "username": "profileuser",
        "password": "testpass123",
    })
    token = signup_res.json()["access_token"]

    response = await client.put("/api/v1/auth/profile", json={
        "full_name": "Updated Name",
        "college_name": "Test College",
        "branch": "CSE",
    }, headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert response.json()["full_name"] == "Updated Name"
    assert response.json()["college_name"] == "Test College"
