// Карта ролей — отображаемое название и URL дашборда
export const ROLE_MAP: Record<
  string,
  { displayName: string; dashboardUrl: string; icon: string }
> = {
  Developer: {
    displayName: "Developer (Admin)",
    dashboardUrl: "/dashboard/admin",
    icon: "code",
  },
  "Главный разработчик": {
    displayName: "Главный разработчик",
    dashboardUrl: "/dashboard/security",
    icon: "shield-check",
  },
  Склад: {
    displayName: "Склад",
    dashboardUrl: "/dashboard/warehouse",
    icon: "warehouse",
  },
  Транспорт: {
    displayName: "Транспорт",
    dashboardUrl: "/dashboard/transport",
    icon: "truck",
  },
  "Технический директор": {
    displayName: "Технический директор",
    dashboardUrl: "/dashboard/cto",
    icon: "settings",
  },
  ПТС: {
    displayName: "ПТС",
    dashboardUrl: "/dashboard/pts",
    icon: "clipboard",
  },
  Проектировщик: {
    displayName: "Проектировщик",
    dashboardUrl: "/dashboard/designer",
    icon: "pen-tool",
  },
  "Президент компании": {
    displayName: "Президент компании",
    dashboardUrl: "/dashboard/president",
    icon: "crown",
  },
  Секретарь: {
    displayName: "Секретарь",
    dashboardUrl: "/dashboard/secretary",
    icon: "phone",
  },
  "Юридический отдел": {
    displayName: "Юридический отдел",
    dashboardUrl: "/dashboard/legal",
    icon: "scale",
  },
  "Отдел охраны труда": {
    displayName: "Отдел охраны труда",
    dashboardUrl: "/dashboard/safety",
    icon: "shield",
  },
  Бухгалтерия: {
    displayName: "Бухгалтерия",
    dashboardUrl: "/dashboard/accounting",
    icon: "calculator",
  },
  "Отдел кадров": {
    displayName: "Отдел кадров",
    dashboardUrl: "/dashboard/hr",
    icon: "users",
  },
  "Отдел руководителей физ.охраной": {
    displayName: "Отдел руководителей физ.охраной",
    dashboardUrl: "/dashboard/security-chief",
    icon: "shield-check",
  },
  Диспетчера: {
    displayName: "Диспетчера",
    dashboardUrl: "/dashboard/dispatcher",
    icon: "radio",
  },
  "Руководитель ЕДС": {
    displayName: "Руководитель ЕДС",
    dashboardUrl: "/dashboard/eds-chief",
    icon: "monitor",
  },
  "Отдел маркетинга": {
    displayName: "Отдел маркетинга",
    dashboardUrl: "/dashboard/marketing",
    icon: "trending-up",
  },
  "Системное администрирование": {
    displayName: "Системное администрирование",
    dashboardUrl: "/dashboard/sysadmin",
    icon: "server",
  },
  "Сервисная служба": {
    displayName: "Сервисная служба",
    dashboardUrl: "/dashboard/service",
    icon: "tool",
  },
  "Руководитель сервисной службы": {
    displayName: "Руководитель сервисной службы",
    dashboardUrl: "/dashboard/service-chief",
    icon: "wrench",
  },
};

export function getRoleDisplayName(role: string): string {
  return ROLE_MAP[role]?.displayName || role;
}

export function getDashboardUrl(role: string): string {
  return ROLE_MAP[role]?.dashboardUrl || "/dashboard";
}

export function getAllRoles(): string[] {
  return Object.keys(ROLE_MAP);
}
