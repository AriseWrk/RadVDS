"""
Миграция: создание таблицы roles и заполнение системными ролями
"""

import asyncio
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from sqlalchemy import text
from src.config import settings


async def migrate():
    from sqlalchemy.ext.asyncio import create_async_engine

    engine = create_async_engine(settings.DATABASE_URL, echo=True)

    migration_sql = [
        # Create roles table
        """
        CREATE TABLE IF NOT EXISTS roles (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            name VARCHAR(100) UNIQUE NOT NULL,
            display_name VARCHAR(255) NOT NULL,
            description TEXT,
            dashboard_url VARCHAR(255),
            icon VARCHAR(50) DEFAULT 'shield',
            color VARCHAR(20) DEFAULT '#6B7280',
            permissions JSON DEFAULT '[]'::json,
            is_system BOOLEAN DEFAULT FALSE,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
        """,
        # Create index on name
        "CREATE INDEX IF NOT EXISTS idx_roles_name ON roles(name)",
    ]

    try:
        async with engine.begin() as conn:
            for sql in migration_sql:
                await conn.execute(text(sql))
            print("✓ Таблица roles создана")

            # Check if roles already exist
            result = await conn.execute(text("SELECT COUNT(*) FROM roles"))
            count = result.scalar()
            if count > 0:
                print(f"✓ Роли уже существуют ({count} записей). Пропускаю заполнение.")
                return

            # Insert system roles
            roles_to_insert = [
                ("Developer", "Developer (Admin)", "Полный доступ ко всем ресурсам", "/dashboard/admin", "code", "#DC2626", ["read", "write", "delete", "admin"], True),
                ("Склад", "Склад", "Управление запасами", "/dashboard/warehouse", "warehouse", "#059669", ["read", "write"], True),
                ("Транспорт", "Транспорт", "Логистика и перевозки", "/dashboard/transport", "truck", "#0891B2", ["read", "write"], True),
                ("Технический директор", "Технический директор", "Управление техническим отделом", "/dashboard/cto", "settings", "#7C3AED", ["read", "write"], True),
                ("ПТС", "ПТС", "Производственно-технический отдел", "/dashboard/pts", "clipboard", "#D97706", ["read", "write"], True),
                ("Проектировщик", "Проектировщик", "Чертежи и проекты", "/dashboard/designer", "pen-tool", "#7C3AED", ["read", "write"], True),
                ("Президент компании", "Президент компании", "Высшее руководство", "/dashboard/president", "crown", "#CA8A04", ["read", "write", "admin"], True),
                ("Секретарь", "Секретарь", "Администрирование", "/dashboard/secretary", "phone", "#475569", ["read", "write"], True),
                ("Юридический отдел", "Юридический отдел", "Правовые вопросы", "/dashboard/legal", "scale", "#1D4ED8", ["read", "write"], True),
                ("Отдел охраны труда", "Отдел охраны труда", "Безопасность труда", "/dashboard/safety", "shield-check", "#DC2626", ["read", "write"], True),
                ("Бухгалтерия", "Бухгалтерия", "Финансы и учёт", "/dashboard/accounting", "calculator", "#16A34A", ["read", "write"], True),
                ("Отдел кадров", "Отдел кадров", "Управление персоналом", "/dashboard/hr", "users", "#7F1D1D", ["read", "write"], True),
                ("Отдел руководителей физ.охраной", "Отдел руководителей физ.охраной", "Физическая охрана", "/dashboard/security-chief", "shield", "#991B1B", ["read", "write"], True),
                ("Диспетчера", "Диспетчера", "Диспетчерская служба", "/dashboard/dispatcher", "radio", "#9333EA", ["read", "write"], True),
                ("Руководитель ЕДС", "Руководитель ЕДС", "Единая диспетчерская служба", "/dashboard/eds-chief", "monitor", "#0284C7", ["read", "write"], True),
                ("Отдел маркетинга", "Отдел маркетинга", "Продвижение и реклама", "/dashboard/marketing", "trending-up", "#EA580C", ["read", "write"], True),
                ("Системное администрирование", "Системное администрирование", "IT инфраструктура", "/dashboard/sysadmin", "server", "#0D9488", ["read", "write", "admin"], True),
                ("Сервисная служба", "Сервисная служба", "Обслуживание", "/dashboard/service", "tool", "#C2410C", ["read", "write"], True),
                ("Руководитель сервисной службы", "Руководитель сервисной службы", "Управление сервисом", "/dashboard/service-chief", "wrench", "#713F12", ["read", "write"], True),
            ]

            for name, display_name, description, dashboard_url, icon, color, permissions, is_system in roles_to_insert:
                import json
                await conn.execute(text("""
                    INSERT INTO roles (name, display_name, description, dashboard_url, icon, color, permissions, is_system)
                    VALUES (:name, :display_name, :description, :dashboard_url, :icon, :color, :permissions, :is_system)
                    ON CONFLICT (name) DO NOTHING
                """), {
                    "name": name,
                    "display_name": display_name,
                    "description": description,
                    "dashboard_url": dashboard_url,
                    "icon": icon,
                    "color": color,
                    "permissions": json.dumps(permissions),
                    "is_system": is_system,
                })

            print("✓ Системные роли добавлены")

    except Exception as e:
        print(f"✗ Ошибка миграции: {e}")
        raise
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(migrate())
