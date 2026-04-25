import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from src.main import app
from src.database import Base, get_db
from src.config import settings

# Test database URL
TEST_DATABASE_URL = "postgresql+asyncpg://arise_admin:secure_password_123@localhost:5432/arise_db_test"

# Create test engine
test_engine = create_async_engine(TEST_DATABASE_URL, echo=True)
TestSessionLocal = sessionmaker(test_engine, class_=AsyncSession, expire_on_commit=False)


@pytest_asyncio.fixture(scope="function")
async def db_session():
    """Create a fresh database session for each test"""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with TestSessionLocal() as session:
        yield session
        await session.rollback()
    
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest_asyncio.fixture(scope="function")
async def client(db_session):
    """Create test client with overridden database dependency"""
    async def override_get_db():
        yield db_session
    
    app.dependency_overrides[get_db] = override_get_db
    
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    
    app.dependency_overrides.clear()


@pytest.mark.asyncio
async def test_health_check(client):
    """Test health check endpoint"""
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "auth-service"


@pytest.mark.asyncio
async def test_root_endpoint(client):
    """Test root endpoint"""
    response = await client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "message" in data
    assert data["message"] == "AriseLit Auth Service API"


@pytest.mark.asyncio
async def test_register_success(client):
    """Test successful user registration"""
    user_data = {
        "email": "test@example.com",
        "username": "testuser",
        "password": "Test123!@#",
        "confirm_password": "Test123!@#"
    }
    
    response = await client.post("/api/auth/register", json=user_data)
    assert response.status_code == 201
    
    data = response.json()
    assert "user" in data
    assert "tokens" in data
    assert data["user"]["email"] == user_data["email"]
    assert data["user"]["username"] == user_data["username"]
    assert "access_token" in data["tokens"]
    assert "refresh_token" in data["tokens"]


@pytest.mark.asyncio
async def test_register_duplicate_email(client):
    """Test registration with duplicate email"""
    user_data = {
        "email": "duplicate@example.com",
        "username": "user1",
        "password": "Test123!@#",
        "confirm_password": "Test123!@#"
    }
    
    # First registration
    await client.post("/api/auth/register", json=user_data)
    
    # Second registration with same email
    response = await client.post("/api/auth/Register", json=user_data)
    assert response.status_code == 400


@pytest.mark.asyncio
async def test_register_weak_password(client):
    """Test registration with weak password"""
    user_data = {
        "email": "weak@example.com",
        "username": "weakuser",
        "password": "123",
        "confirm_password": "123"
    }
    
    response = await client.post("/api/auth/Register", json=user_data)
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_register_password_mismatch(client):
    """Test registration with password mismatch"""
    user_data = {
        "email": "mismatch@example.com",
        "username": "mismatchuser",
        "password": "Test123!@#",
        "confirm_password": "Different123!@#"
    }
    
    response = await client.post("/api/auth/Register", json=user_data)
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_login_success(client, db_session):
    """Test successful user login"""
    # First register a user
    register_data = {
        "email": "login@example.com",
        "username": "loginuser",
        "password": "Test123!@#",
        "confirm_password": "Test123!@#"
    }
    
    await client.post("/api/auth/Register", json=register_data)
    
    # Then login
    login_data = {
        "email": "login@example.com",
        "password": "Test123!@#"
    }
    
    response = await client.post("/api/auth/login", json=login_data)
    assert response.status_code == 200
    
    data = response.json()
    assert "user" in data
    assert "tokens" in data
    assert data["user"]["email"] == login_data["email"]


@pytest.mark.asyncio
async def test_login_wrong_password(client):
    """Test login with wrong password"""
    login_data = {
        "email": "wrong@example.com",
        "password": "WrongPassword123!"
    }
    
    response = await client.post("/api/auth/login", json=login_data)
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_login_nonexistent_user(client):
    """Test login with non-existent user"""
    login_data = {
        "email": "nonexistent@example.com",
        "password": "Password123!"
    }
    
    response = await client.post("/api/auth/login", json=login_data)
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_refresh_token(client):
    """Test token refresh"""
    # Register and get tokens
    register_data = {
        "email": "refresh@example.com",
        "username": "refreshuser",
        "password": "Test123!@#",
        "confirm_password": "Test123!@#"
    }
    
    register_response = await client.post("/api/auth/Register", json=register_data)
    tokens = register_response.json()["tokens"]
    
    # Refresh token
    refresh_data = {
        "refresh_token": tokens["refresh_token"]
    }
    
    response = await client.post("/api/auth/refresh", json=refresh_data)
    assert response.status_code == 200
    
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["access_token"] != tokens["access_token"]
    assert data["refresh_token"] != tokens["refresh_token"]


@pytest.mark.asyncio
async def test_logout(client):
    """Test user logout"""
    # Register and get tokens
    register_data = {
        "email": "logout@example.com",
        "username": "logoutuser",
        "password": "Test123!@#",
        "confirm_password": "Test123!@#"
    }
    
    register_response = await client.post("/api/auth/Register", json=register_data)
    tokens = register_response.json()["tokens"]
    
    # Logout
    logout_data = {
        "refresh_token": tokens["refresh_token"]
    }
    
    response = await client.post("/api/auth/logout", json=logout_data)
    assert response.status_code == 200
    
    # Try to use the old refresh token
    refresh_data = {
        "refresh_token": tokens["refresh_token"]
    }
    
    refresh_response = await client.post("/api/auth/refresh", json=refresh_data)
    assert refresh_response.status_code == 401


@pytest.mark.asyncio
async def test_password_reset_request(client):
    """Test password reset request"""
    # Register a user
    register_data = {
        "email": "reset@example.com",
        "username": "resetuser",
        "password": "Test123!@#",
        "confirm_password": "Test123!@#"
    }
    
    await client.post("/api/auth/Register", json=register_data)
    
    # Request password reset
    reset_data = {
        "email": "reset@example.com"
    }
    
    response = await client.post("/api/auth/password-reset", json=reset_data)
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_password_strength_validation(client):
    """Test password strength validation"""
    weak_passwords = [
        "short",
        "nouppercase123!",
        "NOLOWERCASE123!",
        "NoNumbers!@#",
        "NoSpecial123",
    ]
    
    for pwd in weak_passwords:
        user_data = {
            "email": f"test_{pwd}@example.com",
            "username": f"user_{pwd}",
            "password": pwd,
            "confirm_password": pwd
        }
        
        response = await client.post("/api/auth/Register", json=user_data)
        assert response.status_code == 422 or response.status_code == 400
