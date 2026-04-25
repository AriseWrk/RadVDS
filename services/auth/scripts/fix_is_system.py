import asyncio
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def main():
    async with async_session_maker() as session:
        await session.execute(text("UPDATE roles SET is_system = TRUE, is_active = TRUE"))
        await session.commit()
        print("Updated!")
        
        result = await session.execute(text("SELECT name, is_system, is_active FROM roles ORDER BY name"))
        for r in result.fetchall():
            print(f"  {r[0]}: system={r[1]} active={r[2]}")

asyncio.run(main())
