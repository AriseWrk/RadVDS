"""
Создать пользователя с ролью Developer (админ)
"""
import asyncio, sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import select
from src.database import get_db, async_session_maker
from src.models import User
from src.utils import get_password_hash
from src.roles import UserRole

ADMIN_EMAIL = "admin@arise.com"
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "Admin123!"

async def seed_admin():
    async with async_session_maker() as session:
        existing = await session.execute(select(User).where(User.email == ADMIN_EMAIL))
        if existing.scalar_one_or_none():
            print(f"✓ Админ {ADMIN_EMAIL} уже существует")
            return

        admin_user = User(
            email=ADMIN_EMAIL,
            username=ADMIN_USERNAME,
            password_hash=get_password_hash(ADMIN_PASSWORD),
            full_name="Системный Администратор",
            role=UserRole.DEVELOPER,
            is_active=True,
            is_verified=True,
        )
        session.add(admin_user)
        await session.commit()
        print(f"✓ Админ создан: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")

if __name__ == "__main__":
    asyncio.run(seed_admin())
