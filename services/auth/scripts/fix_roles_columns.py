import asyncio, sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def fix_roles_table():
    async with async_session_maker() as session:
        columns_to_add = [
            ("dashboard_url", "VARCHAR(255)"),
            ("icon", "VARCHAR(50) DEFAULT 'shield'"),
            ("color", "VARCHAR(20) DEFAULT '#6B7280'"),
            ("permissions", "JSON DEFAULT '[]'::json"),
            ("is_system", "BOOLEAN DEFAULT FALSE"),
            ("is_active", "BOOLEAN DEFAULT TRUE"),
            ("updated_at", "TIMESTAMP WITH TIME ZONE DEFAULT NOW()"),
        ]
        
        # Check existing columns
        result = await session.execute(text(
            "SELECT column_name FROM information_schema.columns WHERE table_name = 'roles'"
        ))
        existing = {row[0] for row in result.fetchall()}
        
        for col_name, col_type in columns_to_add:
            if col_name not in existing:
                sql = f"ALTER TABLE roles ADD COLUMN {col_name} {col_type}"
                await session.execute(text(sql))
                print(f"  Added column: {col_name}")
            else:
                print(f"  Column exists: {col_name}")
        
        await session.commit()
        print("Done!")

asyncio.run(fix_roles_table())
