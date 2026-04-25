import asyncio, sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import select
from src.database import async_session_maker
from src.models import User
from src.utils import get_password_hash
from src.roles import UserRole

async def check_and_fix():
    async with async_session_maker() as session:
        result = await session.execute(select(User))
        users = result.scalars().all()
        for u in users:
            print(f"Email: {u.email}, Role: {u.role}, Active: {u.is_active}")
        
        # Fix admin role if needed
        admin = await session.execute(select(User).where(User.email == "admin@arise.com"))
        admin_user = admin.scalar_one_or_none()
        if admin_user and admin_user.role != UserRole.DEVELOPER:
            print(f"Fixing admin role from '{admin_user.role}' to '{UserRole.DEVELOPER}'")
            admin_user.role = UserRole.DEVELOPER
            await session.commit()
            print("✓ Role fixed")

if __name__ == "__main__":
    asyncio.run(check_and_fix())
