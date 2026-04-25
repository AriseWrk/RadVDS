import asyncio, sys, os, json
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from sqlalchemy import text
from src.database import async_session_maker

async def fix_roles_data():
    async with async_session_maker() as session:
        # Fix permissions
        await session.execute(text("UPDATE roles SET permissions = '[\"read\", \"write\"]'::json WHERE permissions IS NULL"))
        await session.execute(text("UPDATE roles SET permissions = '[\"read\", \"write\"]'::json WHERE permissions::text = '\"null\"'"))
        
        # Set dashboard URLs
        dashboards = {
            'Developer': '/dashboard/admin', 'Склад': '/dashboard/warehouse',
            'Транспорт': '/dashboard/transport', 'ПТС': '/dashboard/pts',
            'Проектировщик': '/dashboard/designer', 'Президент компании': '/dashboard/president',
            'Секретарь': '/dashboard/secretary', 'Юридический отдел': '/dashboard/legal',
            'Отдел охраны труда': '/dashboard/safety', 'Бухгалтерия': '/dashboard/accounting',
            'Отдел кадров': '/dashboard/hr', 'Отдел руководителей физ.охраной': '/dashboard/security-chief',
            'Диспетчера': '/dashboard/dispatcher', 'Руководитель ЕДС': '/dashboard/eds-chief',
            'Отдел маркетинга': '/dashboard/marketing', 'Системное администрирование': '/dashboard/sysadmin',
            'Сервисная служба': '/dashboard/service', 'Руководитель сервисной службы': '/dashboard/service-chief',
            'Технический директор': '/dashboard/cto',
        }
        for name, url in dashboards.items():
            await session.execute(text("UPDATE roles SET dashboard_url = :url WHERE name = :name"), {"name": name, "url": url})
        
        # Set icons
        icons = {'Developer': 'code', 'Склад': 'warehouse', 'Транспорт': 'truck', 'ПТС': 'clipboard',
            'Проектировщик': 'pen-tool', 'Президент компании': 'crown', 'Секретарь': 'phone',
            'Юридический отдел': 'scale', 'Отдел охраны труда': 'shield-check', 'Бухгалтерия': 'calculator',
            'Отдел кадров': 'users', 'Отдел руководителей физ.охраной': 'shield', 'Диспетчера': 'radio',
            'Руководитель ЕДС': 'monitor', 'Отдел маркетинга': 'trending-up', 'Системное администрирование': 'server',
            'Сервисная служба': 'tool', 'Руководитель сервисной службы': 'wrench', 'Технический директор': 'settings'}
        for name, icon in icons.items():
            await session.execute(text("UPDATE roles SET icon = :icon WHERE name = :name"), {"name": name, "icon": icon})
        
        # Set colors
        colors = {'Developer': '#DC2626', 'Склад': '#059669', 'Транспорт': '#0891B2', 'ПТС': '#D97706',
            'Проектировщик': '#7C3AED', 'Президент компании': '#CA8A04', 'Секретарь': '#475569',
            'Юридический отдел': '#1D4ED8', 'Отдел охраны труда': '#DC2626', 'Бухгалтерия': '#16A34A',
            'Отдел кадров': '#7F1D1D', 'Отдел руководителей физ.охраной': '#991B1B', 'Диспетчера': '#9333EA',
            'Руководитель ЕДС': '#0284C7', 'Отдел маркетинга': '#EA580C', 'Системное администрирование': '#0D9488',
            'Сервисная служба': '#C2410C', 'Руководитель сервисной службы': '#713F12', 'Технический директор': '#7C3AED'}
        for name, color in colors.items():
            await session.execute(text("UPDATE roles SET color = :color WHERE name = :name"), {"name": name, "color": color})
        
        await session.commit()
        
        result = await session.execute(text("SELECT name, display_name, is_system, is_active, color, icon FROM roles ORDER BY name"))
        print("\nRoles:")
        for r in result.fetchall():
            print(f"  {r[0]} | system={r[2]} | active={r[3]} | {r[4]}")

asyncio.run(fix_roles_data())
