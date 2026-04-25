import asyncio, sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def migrate():
    async with async_session_maker() as session:
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS notifications (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                type VARCHAR(50) NOT NULL DEFAULT 'info',
                category VARCHAR(100),
                is_read BOOLEAN DEFAULT FALSE,
                read_at TIMESTAMP WITH TIME ZONE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                expires_at TIMESTAMP WITH TIME ZONE
            )
        """))
        await session.execute(text("CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id)"))
        await session.execute(text("CREATE INDEX IF NOT EXISTS idx_notif_read ON notifications(is_read)"))
        await session.commit()
        print("✓ Table notifications created")
        
        # Seed some sample notifications
        result = await session.execute(text("SELECT COUNT(*) FROM notifications"))
        count = result.scalar()
        if count == 0:
            # Get first user
            user_result = await session.execute(text("SELECT id FROM users LIMIT 1"))
            user_row = user_result.fetchone()
            if user_row:
                user_id = user_row[0]
                await session.execute(text("""
                    INSERT INTO notifications (user_id, title, message, type, category) VALUES
                    (:uid, 'Добро пожаловать!', 'Система мониторинга AriseLit запущена успешно.', 'success', 'system'),
                    (:uid, 'Обновление безопасности', 'JWT токены обновлены. Проверьте настройки.', 'info', 'security'),
                    (:uid, 'Новый пользователь', 'Зарегистрирован новый пользователь в системе.', 'info', 'user'),
                    (:uid, 'Резервное копирование', 'Автоматический бэкап БД выполнен успешно.', 'success', 'system'),
                    (:uid, 'Предупреждение', 'Высокая нагрузка на сервер БД обнаружена.', 'warning', 'system'),
                    (:uid, 'Обновление ролей', 'Добавлены новые роли в систему.', 'info', 'role')
                """), {"uid": str(user_id)})
                await session.commit()
                print("✓ Sample notifications seeded")

asyncio.run(migrate())
