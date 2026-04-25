"""
Миграция: добавление новых полей в таблицу users
- full_name (String 255)
- phone_personal (String 50)
- phone_work (String 50)
- position (String 255)
- accessible_departments (JSON)

Запуск: python scripts/migrate_user_fields.py
"""

import asyncio
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sqlalchemy import text
from src.config import settings


async def migrate():
    """Run database migration for new user fields"""
    from sqlalchemy.ext.asyncio import create_async_engine

    engine = create_async_engine(settings.DATABASE_URL, echo=True)

    migration_sql = [
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name VARCHAR(255)",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_personal VARCHAR(50)",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_work VARCHAR(50)",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS position VARCHAR(255)",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS accessible_departments JSON DEFAULT '[]'::json",
    ]

    try:
        async with engine.begin() as conn:
            # Check if columns already exist
            columns_query = """
            SELECT column_name
            FROM information_schema.columns
            WHERE table_name = 'users'
            AND column_name IN ('full_name', 'phone_personal', 'phone_work', 'position', 'accessible_departments')
            """
            result = await conn.execute(text(columns_query))
            existing_columns = [row[0] for row in result.fetchall()]

            if len(existing_columns) == 5:
                print("✓ Все колонки уже существуют. Миграция не требуется.")
                return

            print(f"Найдено {len(existing_columns)} из 5 новых колонок: {existing_columns}")
            print("Применяю миграцию...")

            for idx, sql in enumerate(migration_sql, 1):
                await conn.execute(text(sql))
                print(f"  [{idx}/5] Применено: {sql.split('ADD COLUMN IF NOT EXISTS')[1].split()[0] if 'ADD COLUMN' in sql else 'OK'}")

            print("✓ Миграция успешно применена!")

            # Verify
            result = await conn.execute(text(columns_query))
            final_columns = [row[0] for row in result.fetchall()]
            print(f"✓ После миграции: {final_columns}")

    except Exception as e:
        print(f"✗ Ошибка миграции: {e}")
        raise
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(migrate())
