from enum import Enum


class UserRole(str, Enum):
    # Администратор — полный доступ
    DEVELOPER = "Developer"

    # Главный разработчик — модуль безопасности
    CHIEF_DEVELOPER = "Главный разработчик"

    # Склад
    WAREHOUSE = "Склад"
    
    # Транспорт
    TRANSPORT = "Транспорт"
    
    # Технический директор
    CTO = "Технический директор"
    
    # ПТС (Производственно-технический отдел)
    PTS = "ПТС"
    
    # Проектировщик
    DESIGNER = "Проектировщик"
    
    # Президент компании
    PRESIDENT = "Президент компании"
    
    # Секретарь
    SECRETARY = "Секретарь"
    
    # Юридический отдел
    LEGAL = "Юридический отдел"
    
    # Отдел охраны труда
    SAFETY = "Отдел охраны труда"
    
    # Бухгалтерия
    ACCOUNTING = "Бухгалтерия"
    
    # Отдел кадров
    HR = "Отдел кадров"
    
    # Отдел руководителей физ.охраной
    SECURITY_CHIEF = "Отдел руководителей физ.охраной"
    
    # Диспетчера
    DISPATCHER = "Диспетчера"
    
    # Руководитель ЕДС
    EDS_CHIEF = "Руководитель ЕДС"
    
    # Отдел маркетинга
    MARKETING = "Отдел маркетинга"
    
    # Системное администрирование
    SYSADMIN = "Системное администрирование"
    
    # Сервисная служба
    SERVICE = "Сервисная служба"
    
    # Руководитель сервисной службы
    SERVICE_CHIEF = "Руководитель сервисной службы"


# Роли с полным доступом ко всем ресурсам
ADMIN_ROLES = {UserRole.DEVELOPER, UserRole.CHIEF_DEVELOPER}

# Карта дашбордов для каждой роли
ROLE_DASHBOARD_MAP = {
    UserRole.DEVELOPER: "/dashboard/admin",
    UserRole.CHIEF_DEVELOPER: "/dashboard/security",
    UserRole.WAREHOUSE: "/dashboard/warehouse",
    UserRole.TRANSPORT: "/dashboard/transport",
    UserRole.CTO: "/dashboard/cto",
    UserRole.PTS: "/dashboard/pts",
    UserRole.DESIGNER: "/dashboard/designer",
    UserRole.PRESIDENT: "/dashboard/president",
    UserRole.SECRETARY: "/dashboard/secretary",
    UserRole.LEGAL: "/dashboard/legal",
    UserRole.SAFETY: "/dashboard/safety",
    UserRole.ACCOUNTING: "/dashboard/accounting",
    UserRole.HR: "/dashboard/hr",
    UserRole.SECURITY_CHIEF: "/dashboard/security-chief",
    UserRole.DISPATCHER: "/dashboard/dispatcher",
    UserRole.EDS_CHIEF: "/dashboard/eds-chief",
    UserRole.MARKETING: "/dashboard/marketing",
    UserRole.SYSADMIN: "/dashboard/sysadmin",
    UserRole.SERVICE: "/dashboard/service",
    UserRole.SERVICE_CHIEF: "/dashboard/service-chief",
}


def get_dashboard_url(role: str) -> str:
    """Получить URL дашборда для роли"""
    return ROLE_DASHBOARD_MAP.get(UserRole(role), "/dashboard")


def is_admin_role(role: str) -> bool:
    """Проверить, является ли роль админской"""
    return role in [r.value for r in ADMIN_ROLES]
