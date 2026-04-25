"""
Миграция: система физической охраны
"""
import asyncio, sys, os
from datetime import datetime, timezone, date
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def migrate():
    async with async_session_maker() as session:
        # Security guards table
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS security_guards (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                full_name VARCHAR(255) NOT NULL,
                badge_number VARCHAR(50) UNIQUE NOT NULL,
                phone VARCHAR(50),
                post VARCHAR(255),
                shift VARCHAR(50),
                status VARCHAR(20) DEFAULT 'off_duty',
                assigned_object VARCHAR(255),
                photo_url VARCHAR(500),
                hire_date DATE,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        print("✓ Table: security_guards")

        # Security objects/posts
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS security_objects (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(255) NOT NULL,
                code VARCHAR(50) UNIQUE,
                type VARCHAR(50),
                location VARCHAR(255),
                floor VARCHAR(50),
                status VARCHAR(20) DEFAULT 'secured',
                camera_count INT DEFAULT 0,
                access_control BOOLEAN DEFAULT TRUE,
                alarm_enabled BOOLEAN DEFAULT TRUE,
                description TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        print("✓ Table: security_objects")

        # Security incidents
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS security_incidents (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                incident_number VARCHAR(50) UNIQUE NOT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                type VARCHAR(50),
                severity VARCHAR(20),
                location VARCHAR(255),
                object_id UUID REFERENCES security_objects(id),
                reported_by VARCHAR(255),
                reported_by_role VARCHAR(100),
                assigned_to VARCHAR(255),
                status VARCHAR(20) DEFAULT 'open',
                response_time_min INT,
                resolution TEXT,
                reported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                resolved_at TIMESTAMP WITH TIME ZONE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        print("✓ Table: security_incidents")

        # Security shifts
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS security_shifts (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                date DATE NOT NULL,
                shift VARCHAR(50),
                guard_id UUID REFERENCES security_guards(id),
                object_id UUID REFERENCES security_objects(id),
                post_name VARCHAR(255),
                start_time TIME,
                end_time TIME,
                status VARCHAR(20) DEFAULT 'scheduled',
                notes TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        print("✓ Table: security_shifts")

        # Patrol logs
        await session.execute(text("""
            CREATE TABLE IF NOT EXISTS security_patrols (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                guard_id UUID REFERENCES security_guards(id),
                route VARCHAR(255),
                checkpoint VARCHAR(255),
                status VARCHAR(20),
                notes TEXT,
                started_at TIMESTAMP WITH TIME ZONE,
                completed_at TIMESTAMP WITH TIME ZONE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        print("✓ Table: security_patrols")

        # Seed demo data
        result = await session.execute(text("SELECT COUNT(*) FROM security_guards"))
        if result.scalar() == 0:
            guards = [
                ("Иванов Сергей Петрович", "SG-001", "+7-999-111-11-11", "КПП Главный", "День", "on_duty", "Главный вход"),
                ("Петров Алексей Николаевич", "SG-002", "+7-999-111-11-12", "КПП Склад", "День", "on_duty", "Склад"),
                ("Сидоров Дмитрий Иванович", "SG-003", "+7-999-111-11-13", "Периметр", "Ночь", "off_duty", None),
                ("Козлов Андрей Сергеевич", "SG-004", "+7-999-111-11-14", "Пост Охраны 1", "День", "on_duty", "Серверная"),
                ("Морозов Виктор Павлович", "SG-005", "+7-999-111-11-15", "КПП Парковка", "Смена", "on_duty", "Парковка"),
                ("Новиков Игорь Олегович", "SG-006", "+7-999-111-11-16", "Патруль", "Ночь", "on_duty", "Периметр"),
                ("Волков Максим Андреевич", "SG-007", "+7-999-111-11-17", "КПП Главный", "Ночь", "off_duty", None),
                ("Лебедев Роман Алексеевич", "SG-008", "+7-999-111-11-18", "Пост Охраны 2", "Смена", "off_duty", None),
            ]
            for name, badge, phone, post, shift, status, obj in guards:
                await session.execute(text("""
                    INSERT INTO security_guards (full_name, badge_number, phone, post, shift, status, assigned_object, hire_date)
                    VALUES (:name, :badge, :phone, :post, :shift, :status, :obj, :date)
                """), {"name": name, "badge": badge, "phone": phone, "post": post, "shift": shift, "status": status, "obj": obj, "date": date(2024, 1, 15)})
            print(f"✓ Seeded {len(guards)} guards")

        # Seed objects
        result = await session.execute(text("SELECT COUNT(*) FROM security_objects"))
        if result.scalar() == 0:
            objects = [
                ("Главный вход (КПП)", "OBJ-001", "checkpoint", "1 этаж, главный вход", "1", "secured", 4, True, True, "Основной контрольно-пропускной пункт"),
                ("Склад — Вход", "OBJ-002", "checkpoint", "Цокольный этаж", "Цоколь", "secured", 2, True, True, "КПП складского комплекса"),
                ("Серверная", "OBJ-003", "restricted", "2 этаж, комната 205", "2", "secured", 6, True, True, "Серверная комната, ограниченный доступ"),
                ("Парковка", "OBJ-004", "perimeter", "Территория", "-", "secured", 3, False, True, "Охрана парковки и территории"),
                ("Периметр здания", "OBJ-005", "perimeter", "По периметру здания", "-", "secured", 8, False, True, "Обход по периметру"),
                ("Офис 301 (Руководство)", "OBJ-006", "restricted", "3 этаж, офис 301", "3", "secured", 2, True, False, "Охрана руководства"),
                ("Конференц-зал", "OBJ-007", "public", "2 этаж", "2", "secured", 1, False, False, "Контроль конференц-зала"),
                ("АБК (Админ. корпус)", "OBJ-008", "checkpoint", "Отдельное здание", "1", "secured", 3, True, True, "Административный корпус"),
            ]
            for name, code, type_, loc, floor, status, cams, ac, alarm, desc in objects:
                await session.execute(text("""
                    INSERT INTO security_objects (name, code, type, location, floor, status, camera_count, access_control, alarm_enabled, description)
                    VALUES (:name, :code, :type, :loc, :floor, :status, :cams, :ac, :alarm, :desc)
                """), {"name": name, "code": code, "type": type_, "loc": loc, "floor": floor, "status": status, "cams": cams, "ac": ac, "alarm": alarm, "desc": desc})
            print(f"✓ Seeded {len(objects)} objects")

        # Seed incidents
        result = await session.execute(text("SELECT COUNT(*) FROM security_incidents"))
        if result.scalar() == 0:
            incidents = [
                ("INC-001", "Пропуск без пропуска", "Посетитель попытался пройти без пропуска", "access_violation", "low", "Главный вход", None, "Сидоров Д.И.", "Охранник", "Иванов С.П.", "resolved", 2, "Пропуск оформлен, посетитель пропущен", "2026-04-06 10:15:00+00", "2026-04-06 10:17:00+00"),
                ("INC-002", "Подозрительный предмет", "Обнаружена сумка без хозяина на парковке", "suspicious_item", "high", "Парковка", None, "Морозов В.П.", "Охранник", "Новиков И.О.", "investigating", 5, "Предмет осмотрен, угрозы нет", "2026-04-06 08:30:00+00", None),
                ("INC-003", "Попытка проникновения", "Неизвестный пытался проникнуть через окно склада", "break_in_attempt", "critical", "Склад — Вход", None, "Петров А.Н.", "Охранник", "Козлов А.С.", "open", 1, "Вызвана полиция, задержан", "2026-04-06 02:45:00+00", None),
                ("INC-004", "Отключена камера", "Камера #3 на периметре не передаёт сигнал", "equipment_failure", "medium", "Периметр здания", None, "Новиков И.О.", "Охранник", "Козлов А.С.", "in_progress", 10, "Отправлен техник", "2026-04-06 14:00:00+00", None),
                ("INC-005", "Пожарная тревога", "Сработал датчик дыма на 2 этаже", "fire_alarm", "critical", "Серверная", None, "Иванов С.П.", "Охранник", "Козлов А.С.", "resolved", 0, "Ложное срабатывание, датчик заменён", "2026-04-05 16:20:00+00", "2026-04-05 16:45:00+00"),
                ("INC-006", "Конфликт на КПП", "Сотрудник отказался предъявить пропуск", "conflict", "medium", "Главный вход", None, "Сидоров Д.И.", "Охранник", "Иванов С.П.", "resolved", 5, "Ситуация урегулирована, сотрудник предупреждён", "2026-04-06 11:30:00+00", "2026-04-06 11:40:00+00"),
            ]
            for num, title, desc, type_, sev, loc, obj_id, reporter, role, assigned, status, resp, resolution, rep_at, res_at in incidents:
                await session.execute(text("""
                    INSERT INTO security_incidents (incident_number, title, description, type, severity, location, object_id, reported_by, reported_by_role, assigned_to, status, response_time_min, resolution, reported_at, resolved_at)
                    VALUES (:num, :title, :desc, :type, :sev, :loc, :obj_id, :reporter, :role, :assigned, :status, :resp, :resolution, :rep_at, :res_at)
                """), {"num": num, "title": title, "desc": desc, "type": type_, "sev": sev, "loc": loc, "obj_id": obj_id, "reporter": reporter, "role": role, "assigned": assigned, "status": status, "resp": resp, "resolution": resolution, "rep_at": datetime.fromisoformat(rep_at.replace("+00", "+00:00")), "res_at": datetime.fromisoformat(res_at.replace("+00", "+00:00")) if res_at else None})
            print(f"✓ Seeded {len(incidents)} incidents")

        # Seed shifts for today
        result = await session.execute(text("SELECT COUNT(*) FROM security_shifts"))
        if result.scalar() == 0:
            shifts = [
                ("2026-04-06", "День", 0, 0, "КПП Главный", "08:00", "20:00", "active"),
                ("2026-04-06", "День", 1, 1, "КПП Склад", "08:00", "20:00", "active"),
                ("2026-04-06", "День", 3, 2, "Пост Охраны 1", "08:00", "20:00", "active"),
                ("2026-04-06", "День", 4, 3, "КПП Парковка", "08:00", "20:00", "active"),
                ("2026-04-06", "Ночь", 2, 4, "Периметр", "20:00", "08:00", "scheduled"),
                ("2026-04-06", "Ночь", 6, 0, "КПП Главный", "20:00", "08:00", "scheduled"),
                ("2026-04-06", "Смена", 5, 4, "Патруль", "14:00", "02:00", "active"),
                ("2026-04-06", "Смена", 7, 5, "Пост Охраны 2", "14:00", "02:00", "active"),
            ]
            for shift_date, shift, guard_idx, obj_idx, post, start, end, status in shifts:
                from datetime import time as dtime
                start_t = dtime.fromisoformat(start)
                end_t = dtime.fromisoformat(end)
                shift_d = date.fromisoformat(shift_date)
                await session.execute(text("""
                    INSERT INTO security_shifts (date, shift, guard_id, object_id, post_name, start_time, end_time, status)
                    SELECT :date, :shift, id, :obj_id, :post, :start, :end, :status FROM security_guards LIMIT 1 OFFSET :guard_idx
                """), {"date": shift_d, "shift": shift, "obj_id": None, "post": post, "start": start_t, "end": end_t, "status": status, "guard_idx": guard_idx})
            print("✓ Seeded shifts")

        # Seed patrols
        result = await session.execute(text("SELECT COUNT(*) FROM security_patrols"))
        if result.scalar() == 0:
            patrols = [
                (5, "Периметр 1-й этаж", "Точка А", "completed", "Всё в порядке", "2026-04-06 09:00:00+00", "2026-04-06 09:20:00+00"),
                (5, "Периметр 2-й этаж", "Точка Б", "completed", "Всё в порядке", "2026-04-06 11:00:00+00", "2026-04-06 11:25:00+00"),
                (5, "Парковка", "Точка В", "completed", "Обнаружена подозрительная сумка", "2026-04-06 13:00:00+00", "2026-04-06 13:15:00+00"),
                (0, "КПП Главный", "Точка А", "completed", "Нарушений нет", "2026-04-06 10:00:00+00", "2026-04-06 10:05:00+00"),
            ]
            for guard_idx, route, cp, status, notes, started, completed in patrols:
                await session.execute(text("""
                    INSERT INTO security_patrols (guard_id, route, checkpoint, status, notes, started_at, completed_at)
                    SELECT id, :route, :cp, :status, :notes, :started, :completed FROM security_guards LIMIT 1 OFFSET :guard_idx
                """), {"route": route, "cp": cp, "status": status, "notes": notes, "started": datetime.fromisoformat(started.replace("+00", "+00:00")), "completed": datetime.fromisoformat(completed.replace("+00", "+00:00")), "guard_idx": guard_idx})
            print("✓ Seeded patrols")

        await session.commit()
        print("\n✓ Security module migrated successfully!")

asyncio.run(migrate())
