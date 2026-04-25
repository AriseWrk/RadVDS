"""
President/CEO dashboard migration
"""
import asyncio, sys, os
from datetime import date
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def migrate():
    async with async_session_maker() as s:
        await s.execute(text("""
            CREATE TABLE IF NOT EXISTS president_goals (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                title VARCHAR(255) NOT NULL,
                description TEXT,
                category VARCHAR(50),
                status VARCHAR(20) DEFAULT 'planned',
                priority VARCHAR(20) DEFAULT 'medium',
                progress FLOAT DEFAULT 0,
                start_date DATE,
                target_date DATE,
                responsible VARCHAR(255),
                budget FLOAT DEFAULT 0,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        await s.execute(text("""
            CREATE TABLE IF NOT EXISTS president_alerts (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                title VARCHAR(255) NOT NULL,
                description TEXT,
                type VARCHAR(50),
                severity VARCHAR(20) DEFAULT 'info',
                department VARCHAR(255),
                is_read BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        await s.execute(text("""
            CREATE TABLE IF NOT EXISTS president_kpis (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(255) NOT NULL,
                value FLOAT DEFAULT 0,
                target FLOAT DEFAULT 0,
                unit VARCHAR(50),
                trend VARCHAR(20),
                period VARCHAR(50),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        """))
        await s.commit()
        print("✓ Tables created")

        result = await s.execute(text("SELECT COUNT(*) FROM president_goals"))
        if result.scalar() > 0:
            print("✓ Data exists")
            return

        # Seed goals
        goals = [
            ("Расширение рынка", "Выход на 3 новых региона в Q2", "growth", "in_progress", "high", 35, date(2026,1,1), date(2026,6,30), "Козлова М.А.", 500000),
            ("Автоматизация", "Внедрение CRM системы", "tech", "in_progress", "high", 60, date(2026,2,1), date(2026,5,15), "Иванов Д.А.", 800000),
            ("Обучение персонала", "Курсы повышения квалификации", "hr", "planned", "medium", 0, date(2026,4,1), date(2026,12,31), "Петров С.В.", 300000),
            ("Сертификация ISO", "Получение ISO 9001", "compliance", "planned", "high", 0, date(2026,3,1), date(2026,9,30), "Сидорова Е.П.", 400000),
            ("Модернизация оборудования", "Замена устаревшего оборудования", "infra", "in_progress", "medium", 20, date(2026,1,15), date(2026,8,30), "Волков А.Н.", 1500000),
            ("Ребрендинг", "Обновление фирменного стиля", "marketing", "completed", "medium", 100, date(2026,1,1), date(2026,3,31), "Новикова А.С.", 800000),
        ]
        for title, desc, cat, st, prio, prog, sd, td, resp, bud in goals:
            await s.execute(text("INSERT INTO president_goals (title,description,category,status,priority,progress,start_date,target_date,responsible,budget) VALUES (:title,:desc,:cat,:st,:prio,:prog,:sd,:td,:resp,:bud)"),
                {"title": title, "desc": desc, "cat": cat, "st": st, "prio": prio, "prog": prog, "sd": sd, "td": td, "resp": resp, "bud": bud})
        print("✓ 6 goals seeded")

        # Seed alerts
        alerts = [
            ("Просрочен платёж", "ООО СтройМонтаж не оплатил счёт на 450K", "financial", "critical", "Финансы"),
            ("Новый крупный клиент", "ООО ИнвестПроект подписал контракт на 2.3M", "sales", "info", "Продажи"),
            ("Сбой сервера", "Сервер БД был недоступен 15 минут", "tech", "warning", "IT"),
            ("Рост выручки", "Выручка за Q1 выросла на 23% к прошлому году", "finance", "info", "Финансы"),
            ("Текучесть кадров", "3 сотрудника уволились за месяц", "hr", "warning", "HR"),
            ("Сертификат безопасности", "Истёк сертификат SSL основного сайта", "tech", "critical", "IT"),
            ("Выставка СтройЭкспо", "Регистрация на выставку подтверждена", "marketing", "info", "Маркетинг"),
            ("Поставка материалов", "Задержка поставки на 5 дней от поставщика", "operations", "warning", "Снабжение"),
        ]
        for title, desc, type_, sev, dept in alerts:
            await s.execute(text("INSERT INTO president_alerts (title,description,type,severity,department) VALUES (:title,:desc,:type,:sev,:dept)"),
                {"title": title, "desc": desc, "type": type_, "sev": sev, "dept": dept})
        print("✓ 8 alerts seeded")

        # Seed KPIs
        kpis = [
            ("Выручка", 12500000, 15000000, "₽", "up", "Q1 2026"),
            ("Прибыль", 3200000, 4000000, "₽", "up", "Q1 2026"),
            ("Кол-во клиентов", 47, 60, "шт.", "up", "Q1 2026"),
            ("NPS", 72, 80, "балл", "stable", "Q1 2026"),
            ("Текучесть", 8.5, 5.0, "%", "down", "Q1 2026"),
            ("ROI маркетинга", 728, 500, "%", "up", "Q1 2026"),
            ("Выполнение задач", 84, 95, "%", "up", "Q1 2026"),
            ("Загрузка мощностей", 73, 85, "%", "stable", "Q1 2026"),
        ]
        for name, val, tgt, unit, trend, period in kpis:
            await s.execute(text("INSERT INTO president_kpis (name,value,target,unit,trend,period) VALUES (:name,:val,:tgt,:unit,:trend,:period)"),
                {"name": name, "val": val, "tgt": tgt, "unit": unit, "trend": trend, "period": period})
        print("✓ 8 KPIs seeded")

        await s.commit()
        print("\n✓ President module migrated!")

asyncio.run(migrate())
