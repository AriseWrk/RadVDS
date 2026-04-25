import asyncio, sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def migrate():
    async with async_session_maker() as session:
        columns = [
            ("date_of_birth", "TIMESTAMP WITH TIME ZONE"),
            ("bio", "TEXT"),
            ("avatar_url", "VARCHAR(500)"),
            ("avatar_data", "TEXT"),
            ("department", "VARCHAR(255)"),
            ("last_login", "TIMESTAMP WITH TIME ZONE"),
        ]
        result = await session.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'"))
        existing = {row[0] for row in result.fetchall()}
        for col, col_type in columns:
            if col not in existing:
                await session.execute(text(f"ALTER TABLE users ADD COLUMN {col} {col_type}"))
                print(f"  Added: {col}")
            else:
                print(f"  Exists: {col}")
        await session.commit()
        print("Done!")

asyncio.run(migrate())
