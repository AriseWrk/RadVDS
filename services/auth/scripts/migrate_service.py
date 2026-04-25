"""
Service module migration - simplified with raw SQL
"""
import asyncio, sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def migrate():
    async with async_session_maker() as session:
        # Create tables
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS service_staff (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                full_name VARCHAR(255) NOT NULL,
                phone VARCHAR(50),
                email VARCHAR(255),
                position VARCHAR(255),
                specialization VARCHAR(255),
                zone VARCHAR(255),
                status VARCHAR(20) DEFAULT 'available',
                rating FLOAT DEFAULT 5.0,
                tasks_completed INT DEFAULT 0,
                tasks_total INT DEFAULT 0,
                hire_date DATE,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS service_tasks (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                task_number VARCHAR(50) UNIQUE NOT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                type VARCHAR(50),
                priority VARCHAR(20),
                status VARCHAR(20) DEFAULT 'open',
                requested_by VARCHAR(255),
                requested_by_dept VARCHAR(255),
                assigned_to VARCHAR(255),
                assigned_to_id UUID REFERENCES service_staff(id),
                location VARCHAR(255),
                floor VARCHAR(50),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                started_at TIMESTAMP WITH TIME ZONE,
                completed_at TIMESTAMP WITH TIME ZONE,
                resolution TEXT,
                rating INT
            )
        """))
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS service_schedules (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                staff_id UUID REFERENCES service_staff(id),
                date DATE NOT NULL,
                shift VARCHAR(50),
                start_time TIME,
                end_time TIME,
                is_working BOOLEAN DEFAULT TRUE,
                notes TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        await session.commit()
        print("✓ Tables created")

        # Check if data exists
        result = await session.execute(text("SELECT COUNT(*) FROM service_staff"))
        if result.scalar() > 0:
            print("✓ Data already seeded")
            return

        # Seed staff
        await session.execute(text("""
            INSERT INTO service_staff (full_name, phone, email, position, specialization, zone, status, rating, tasks_completed, tasks_total, hire_date) VALUES
            ('Белова Анна Сергеевна', '+7-999-222-11-01', 'belova@arise.local', 'Офис-менеджер', 'Канцелярия, кофе, чистота', 'Офис 1-3 этажи', 'available', 4.8, 142, 150, '2024-03-01'),
            ('Кузнецова Мария Игоревна', '+7-999-222-11-02', 'kuznetsova@arise.local', 'Сервисный координатор', 'Заявки, координация', 'Весь офис', 'available', 4.9, 210, 220, '2023-06-15'),
            ('Смирнова Елена Викторовна', '+7-999-222-11-03', 'smirnova@arise.local', 'Хозяйка офиса', 'Заказ воды, продуктов, хоз.товаров', 'Склад, кухня', 'busy', 4.7, 98, 105, '2024-01-10'),
            ('Попова Дарья Андреевна', '+7-999-222-11-04', 'popova@arise.local', 'Координатор мероприятий', 'Организация мероприятий, поздравления', 'Конференц-залы', 'available', 5.0, 55, 55, '2024-07-01'),
            ('Новикова Ольга Петровна', '+7-999-222-11-05', 'novikova@arise.local', 'Офис-менеджер', 'Приём гостей, пропуска', 'Ресепшн', 'available', 4.6, 87, 95, '2024-02-20'),
            ('Волкова Татьяна Николаевна', '+7-999-222-11-06', 'volkova@arise.local', 'Сервисный специалист', 'Оборудование, мебель, ремонт', 'Весь офис', 'off_duty', 4.5, 120, 130, '2023-09-01')
        """))
        print("✓ Seeded 6 staff")

        # Seed tasks - open/in_progress (no dates yet)
        await session.execute(text("""
            INSERT INTO service_tasks (task_number, title, description, type, priority, status, requested_by, requested_by_dept, assigned_to, location, floor) VALUES
            ('TSK-001', 'Замена картриджа принтера', 'Принтер на 2 этаже не печатает', 'equipment', 'high', 'in_progress', 'Иванов И.И.', 'Бухгалтерия', 'Белова А.С.', '2 этаж, принтер HP', '2'),
            ('TSK-002', 'Заказать воду в кулер', 'Закончилась вода на 3 этаже', 'supplies', 'medium', 'open', 'Петрова А.А.', 'Отдел кадров', 'Смирнова Е.В.', '3 этаж, кухня', '3'),
            ('TSK-003', 'Подготовить конф.зал к встрече', 'Завтра совещание руководства на 10 человек', 'event', 'high', 'scheduled', 'Сидоров В.В.', 'Президент', 'Попова Д.А.', 'Конференц-зал 1', '3'),
            ('TSK-004', 'Ремонт стула в кабинете 305', 'Сломалось колесико', 'furniture', 'low', 'open', 'Козлов Г.Г.', 'ПТС', 'Волкова Т.Н.', 'Кабинет 305', '3')
        """))
        # Seed completed tasks (with dates)
        await session.execute(text("""
            INSERT INTO service_tasks (task_number, title, description, type, priority, status, requested_by, requested_by_dept, assigned_to, location, floor, created_at, started_at, completed_at, resolution, rating) VALUES
            ('TSK-005', 'Уборка после обеда', 'Прошу убрать в переговорке', 'cleaning', 'medium', 'completed', 'Морозов Д.Д.', 'Юр. отдел', 'Новикова О.П.', 'Переговорная 2', '2', NOW() - interval '4 hours', NOW() - interval '3 hours', NOW() - interval '2 hours', 'Убрано, всё чисто', 5),
            ('TSK-006', 'Заказ канцелярии', 'Нужны ручки, блокноты, скрепки', 'supplies', 'low', 'completed', 'Лебедев Р.Р.', 'Маркетинг', 'Кузнецова М.И.', 'Офис маркетинга', '1', NOW() - interval '24 hours', NOW() - interval '23 hours', NOW() - interval '12 hours', 'Заказано, доставка завтра', 4),
            ('TSK-007', 'Поздравить с ДР', 'Сегодня ДР у Иванова И.И.', 'event', 'high', 'in_progress', '', '', 'Попова Д.А.', 'Бухгалтерия', '2', NOW() - interval '2 hours', NOW() - interval '1 hour', NULL, 'Торт заказан', NULL),
            ('TSK-008', 'Настроить проектор', 'Не показывает в конф.зале', 'equipment', 'medium', 'completed', 'Васильев П.П.', 'Склад', 'Белова А.С.', 'Конференц-зал 2', '1', NOW() - interval '48 hours', NOW() - interval '47 hours', NOW() - interval '46 hours', 'Кабель HDMI заменён', 5)
        """))
        print("✓ Seeded 8 tasks")

        # Seed schedules
        await session.execute(text("""
            INSERT INTO service_schedules (date, shift, staff_id, start_time, end_time, is_working)
            SELECT CURRENT_DATE, 'День', id, '08:00', '17:00', TRUE FROM service_staff WHERE id IN (SELECT id FROM service_staff LIMIT 5)
        """))
        print("✓ Seeded schedules")

        await session.commit()
        print("\n✓ Service module migrated successfully!")

asyncio.run(migrate())
