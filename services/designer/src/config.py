from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Настройки сервиса проектировщика."""

    APP_NAME: str = "Designer Service"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@db:5432/designer_db"
    DATABASE_ECHO: bool = False

    # File storage
    CAD_FILES_DIR: str = "/app/cad_files"
    MAX_FILE_SIZE_MB: int = 100

    # AutoCAD Integration
    AUTOCAD_SERVER_URL: str = "http://autocad:8080"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
