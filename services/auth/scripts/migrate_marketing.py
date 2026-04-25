"""Marketing module migration"""
import asyncio, sys, os
from datetime import date
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def migrate():
    async with async_session_maker() as s:
        # Create tables
        for tbl in [
            "CREATE TABLE IF NOT EXISTS marketing_campaigns (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(255) NOT NULL, description TEXT, type VARCHAR(50), channel VARCHAR(50), status VARCHAR(20) DEFAULT 'draft', budget FLOAT DEFAULT 0, spent FLOAT DEFAULT 0, impressions INT DEFAULT 0, clicks INT DEFAULT 0, conversions INT DEFAULT 0, leads INT DEFAULT 0, revenue FLOAT DEFAULT 0, start_date DATE, end_date DATE, manager VARCHAR(255), created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())",
            "CREATE TABLE IF NOT EXISTS marketing_leads (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(255), email VARCHAR(255), phone VARCHAR(50), company VARCHAR(255), source VARCHAR(100), campaign VARCHAR(255), stage VARCHAR(20) DEFAULT 'new', value FLOAT DEFAULT 0, assigned_to VARCHAR(255), notes TEXT, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())",
            "CREATE TABLE IF NOT EXISTS marketing_content (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title VARCHAR(255) NOT NULL, type VARCHAR(50), channel VARCHAR(50), status VARCHAR(20) DEFAULT 'draft', author VARCHAR(255), publish_date DATE, url VARCHAR(500), views INT DEFAULT 0, likes INT DEFAULT 0, shares INT DEFAULT 0, comments INT DEFAULT 0, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())",
            "CREATE TABLE IF NOT EXISTS marketing_channels (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(255) NOT NULL, type VARCHAR(50), status VARCHAR(20) DEFAULT 'active', budget_monthly FLOAT DEFAULT 0, spent_monthly FLOAT DEFAULT 0, leads INT DEFAULT 0, cpa FLOAT DEFAULT 0, roi FLOAT DEFAULT 0, notes TEXT)",
            "CREATE TABLE IF NOT EXISTS marketing_tasks (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title VARCHAR(255) NOT NULL, description TEXT, type VARCHAR(50), status VARCHAR(20) DEFAULT 'todo', priority VARCHAR(20) DEFAULT 'medium', assignee VARCHAR(255), due_date DATE, campaign_id UUID, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())",
            "CREATE TABLE IF NOT EXISTS marketing_team (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), full_name VARCHAR(255) NOT NULL, role VARCHAR(100), email VARCHAR(255), phone VARCHAR(50), specialization VARCHAR(255), status VARCHAR(20) DEFAULT 'active', tasks_completed INT DEFAULT 0, created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW())",
        ]:
            await s.execute(text(tbl))
        await s.commit()
        print("✓ Tables created")

        result = await s.execute(text("SELECT COUNT(*) FROM marketing_campaigns"))
        if result.scalar() > 0:
            print("✓ Data exists")
            return

        # Seed data using individual inserts
        campaigns = [
            dict(name="Весенняя акция 2026", description="Скидка 20%", type="promo", channel="social", status="active", budget=150000, spent=87000, impressions=45000, clicks=3200, conversions=180, leads=95, revenue=890000, start_date=date(2026,3,1), end_date=date(2026,4,30), manager="Козлова М.А."),
            dict(name="SEO Q2", description="ТОП-10", type="seo", channel="organic", status="active", budget=200000, spent=65000, impressions=12000, clicks=8900, conversions=420, leads=180, revenue=1560000, start_date=date(2026,4,1), end_date=date(2026,6,30), manager="Петров С.В."),
            dict(name="Email Апрель", description="Рассылка", type="email", channel="email", status="active", budget=25000, spent=12000, impressions=8500, clicks=1200, conversions=65, leads=34, revenue=340000, start_date=date(2026,4,1), end_date=date(2026,4,30), manager="Сидорова Е.П."),
            dict(name="Контекст", description="Яндекс.Директ", type="ppc", channel="search", status="active", budget=300000, spent=145000, impressions=35000, clicks=2800, conversions=120, leads=78, revenue=720000, start_date=date(2026,3,15), end_date=date(2026,5,15), manager="Иванов Д.А."),
            dict(name="SMM", description="Соцсети", type="smm", channel="social", status="active", budget=80000, spent=34000, impressions=25000, clicks=1500, conversions=45, leads=28, revenue=180000, start_date=date(2026,4,1), end_date=date(2026,4,30), manager="Новикова А.С."),
            dict(name="Выставка", description="СтройЭкспо", type="event", channel="offline", status="planned", budget=500000, spent=120000, impressions=5000, clicks=800, conversions=150, leads=65, revenue=2100000, start_date=date(2026,5,20), end_date=date(2026,5,23), manager="Козлова М.А."),
            dict(name="Партнёры", description="Рефералы", type="referral", channel="partners", status="draft", budget=100000, spent=0, impressions=0, clicks=0, conversions=0, leads=0, revenue=0, start_date=date(2026,6,1), end_date=date(2026,12,31), manager="Петров С.В."),
            dict(name="Ребрендинг", description="Новый стиль", type="branding", channel="multi", status="completed", budget=800000, spent=780000, impressions=50000, clicks=4200, conversions=320, leads=150, revenue=4500000, start_date=date(2026,1,1), end_date=date(2026,3,31), manager="Козлова М.А."),
        ]
        for c in campaigns:
            await s.execute(text("INSERT INTO marketing_campaigns (name,description,type,channel,status,budget,spent,impressions,clicks,conversions,leads,revenue,start_date,end_date,manager) VALUES (:name,:description,:type,:channel,:status,:budget,:spent,:impressions,:clicks,:conversions,:leads,:revenue,:start_date,:end_date,:manager)"), c)
        print("✓ 8 campaigns")

        leads = [
            dict(name="ООО СтройМонтаж", email="info@stroymontazh.ru", phone="+7-495-100-20-30", company="СтройМонтаж", source="website", campaign="Весенняя акция 2026", stage="qualified", value=450000, assigned_to="Иванов Д.А."),
            dict(name="ИП Кузнецов", email="kuznetsov@mail.ru", phone="+7-916-111-22-33", company="ИП Кузнецов", source="social", campaign="SMM", stage="new", value=120000, assigned_to="Новикова А.С."),
            dict(name="АО ПромТех", email="zakupki@promtech.ru", phone="+7-495-200-30-40", company="ПромТех", source="ppc", campaign="Контекст", stage="proposal", value=890000, assigned_to="Иванов Д.А."),
            dict(name="ООО МегаСтрой", email="director@megastroy.ru", phone="+7-495-300-40-50", company="МегаСтрой", source="event", campaign="Выставка", stage="new", value=1200000, assigned_to="Козлова М.А."),
            dict(name="ООО АльфаГрупп", email="office@alfagroup.ru", phone="+7-495-500-60-70", company="АльфаГрупп", source="website", campaign="Весенняя акция 2026", stage="won", value=1500000, assigned_to="Иванов Д.А."),
            dict(name="ООО ИнвестПроект", email="project@investpro.ru", phone="+7-495-700-80-90", company="ИнвестПроект", source="referral", campaign="Партнёры", stage="new", value=2300000, assigned_to="Козлова М.А."),
        ]
        for l in leads:
            await s.execute(text("INSERT INTO marketing_leads (name,email,phone,company,source,campaign,stage,value,assigned_to) VALUES (:name,:email,:phone,:company,:source,:campaign,:stage,:value,:assigned_to)"), l)
        print("✓ 6 leads")

        content = [
            dict(title="5 трендов 2026", type="article", channel="blog", status="published", author="Петров С.В.", publish_date=date(2026,4,1), url="/blog/trends", views=3200, likes=85, shares=34, comments=12),
            dict(title="Видеообзор", type="video", channel="youtube", status="published", author="Новикова А.С.", publish_date=date(2026,4,3), url="/youtube/review", views=8500, likes=230, shares=67, comments=45),
            dict(title="Инфографика", type="infographic", channel="social", status="published", author="Козлова М.А.", publish_date=date(2026,4,5), url="/social/infographic", views=5600, likes=145, shares=89, comments=23),
            dict(title="Email-дайджест", type="email", channel="email", status="draft", author="Сидорова Е.П.", publish_date=date(2026,4,10), url=None, views=0, likes=0, shares=0, comments=0),
        ]
        for c in content:
            await s.execute(text("INSERT INTO marketing_content (title,type,channel,status,author,publish_date,url,views,likes,shares,comments) VALUES (:title,:type,:channel,:status,:author,:publish_date,:url,:views,:likes,:shares,:comments)"), c)
        print("✓ 4 content")

        channels = [
            dict(name="Яндекс.Директ", type="ppc", status="active", budget_monthly=100000, spent_monthly=48000, leads=35, cpa=1371, roi=4.96, notes="Основной PPC"),
            dict(name="VKontakte", type="social", status="active", budget_monthly=30000, spent_monthly=15000, leads=28, cpa=536, roi=3.5, notes="Основная соцсеть"),
            dict(name="Telegram", type="social", status="active", budget_monthly=20000, spent_monthly=8000, leads=18, cpa=444, roi=4.2, notes="TG-канал"),
            dict(name="SEO Органика", type="organic", status="active", budget_monthly=50000, spent_monthly=22000, leads=45, cpa=489, roi=7.09, notes="ТОП-10"),
            dict(name="Email", type="email", status="active", budget_monthly=10000, spent_monthly=4000, leads=22, cpa=182, roi=85.0, notes="База 12K"),
            dict(name="YouTube", type="video", status="active", budget_monthly=25000, spent_monthly=11000, leads=8, cpa=1375, roi=2.8, notes="Видео"),
        ]
        for ch in channels:
            await s.execute(text("INSERT INTO marketing_channels (name,type,status,budget_monthly,spent_monthly,leads,cpa,roi,notes) VALUES (:name,:type,:status,:budget_monthly,:spent_monthly,:leads,:cpa,:roi,:notes)"), ch)
        print("✓ 6 channels")

        tasks = [
            dict(title="Баннер", description="Дизайн 1200x628", type="design", status="in_progress", priority="high", assignee="Новикова А.С.", due_date=date(2026,4,8)),
            dict(title="Статья BIM", description="2000 слов", type="content", status="todo", priority="medium", assignee="Петров С.В.", due_date=date(2026,4,12)),
            dict(title="UTM-метки", description="Разметить", type="analytics", status="done", priority="high", assignee="Иванов Д.А.", due_date=date(2026,4,5)),
            dict(title="Видео", description="Обзор 3-5 мин", type="video", status="in_progress", priority="medium", assignee="Новикова А.С.", due_date=date(2026,4,10)),
            dict(title="Email", description="Рассылка", type="email", status="todo", priority="low", assignee="Сидорова Е.П.", due_date=date(2026,4,10)),
            dict(title="A/B тест", description="Два варианта", type="web", status="in_progress", priority="medium", assignee="Козлова М.А.", due_date=date(2026,4,11)),
            dict(title="Отчёт Q1", description="Маркетинг отчёт", type="report", status="todo", priority="high", assignee="Козлова М.А.", due_date=date(2026,4,15)),
        ]
        for t in tasks:
            await s.execute(text("INSERT INTO marketing_tasks (title,description,type,status,priority,assignee,due_date) VALUES (:title,:description,:type,:status,:priority,:assignee,:due_date)"), t)
        print("✓ 7 tasks")

        team = [
            dict(full_name="Козлова Марина Андреевна", role="CMO", email="kozlova@arise.local", phone="+7-999-333-01-01", specialization="Стратегия", status="active", tasks_completed=45),
            dict(full_name="Петров Сергей Владимирович", role="SEO", email="petrov@arise.local", phone="+7-999-333-01-02", specialization="SEO, контент", status="active", tasks_completed=38),
            dict(full_name="Иванов Дмитрий Алексеевич", role="PPC", email="ivanov@arise.local", phone="+7-999-333-01-03", specialization="Контекст", status="active", tasks_completed=52),
            dict(full_name="Новикова Анна Сергеевна", role="SMM", email="novikova@arise.local", phone="+7-999-333-01-04", specialization="Соцсети", status="active", tasks_completed=67),
            dict(full_name="Сидорова Елена Павловна", role="Email", email="sidorova@arise.local", phone="+7-999-333-01-05", specialization="Рассылки", status="active", tasks_completed=34),
            dict(full_name="Волков Артём Николаевич", role="Дизайнер", email="volkov@arise.local", phone="+7-999-333-01-06", specialization="Графика", status="active", tasks_completed=41),
        ]
        for t in team:
            await s.execute(text("INSERT INTO marketing_team (full_name,role,email,phone,specialization,status,tasks_completed) VALUES (:full_name,:role,:email,:phone,:specialization,:status,:tasks_completed)"), t)
        print("✓ 6 team")

        await s.commit()
        print("\n✓ Marketing module migrated!")

asyncio.run(migrate())
