import asyncio, sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker
from src.utils import get_password_hash

async def main():
    async with async_session_maker() as session:
        # List all users
        result = await session.execute(text("SELECT email, username, role FROM users"))
        print("Users:")
        for r in result.fetchall():
            print(f"  {r[0]} | {r[1]} | {r[2]}")
        
        # Fix admin password
        await session.execute(text("UPDATE users SET password_hash = :hash WHERE email = 'admin@arise.com'"),
            {"hash": get_password_hash("Admin123!")})
        await session.commit()
        print("\nAdmin password reset to: Admin123!")

asyncio.run(main())
