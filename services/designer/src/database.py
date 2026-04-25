from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from src.config import get_settings


settings = get_settings()

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DATABASE_ECHO,
    pool_pre_ping=True,
)

async_session_maker = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


async def init_db():
    """Инициализация базы данных."""
    async with engine.begin() as conn:
        # Импорт моделей для создания таблиц
        from src import models  # noqa: F401

        await conn.run_sync(Base.metadata.create_all)


async def close_db():
    """Закрытие соединения с базой данных."""
    await engine.dispose()


async def get_db() -> AsyncSession:
    """Получение сессии базы данных."""
    async with async_session_maker() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
