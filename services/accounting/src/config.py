from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Настройки сервиса бухгалтерии."""

    # Application
    APP_NAME: str = "accounting-service"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    PORT: int = 8002

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://arise_admin:secure_password_123@postgres:5432/arise_db"

    # Redis
    REDIS_URL: str = "redis://:redis_secure_pass@redis:6379/2"

    # JWT
    JWT_SECRET: str = "your-super-secret-jwt-key-change-in-production"

    # Environment
    ENVIRONMENT: str = "development"

    # 1C Integration
    ONEC_ENABLED: bool = False
    ONEC_BASE_URL: str = "http://1c-server:8080/hs/Exchange"
    ONEC_USERNAME: str = ""
    ONEC_PASSWORD: str = ""
    ONEC_SYNC_INTERVAL_MINUTES: int = 60

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
