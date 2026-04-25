import asyncio, sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def check_roles_table():
    async with async_session_maker() as session:
        # Check columns
        result = await session.execute(text(
            "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'roles' ORDER BY ordinal_position"
        ))
        cols = result.fetchall()
        if not cols:
            print("Table 'roles' does not exist or is empty!")
            return
        print("Columns in roles table:")
        for c in cols:
            print(f"  {c[0]} ({c[1]})")

asyncio.run(check_roles_table())
