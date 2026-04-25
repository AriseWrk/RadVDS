import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Users,
  Shield,
  Settings,
  BarChart3,
  FileText,
  Bell,
  Database,
  Globe,
  Layers,
  ClipboardCheck,
  ShieldCheck,
  HardHat,
  Scale,
  Phone,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";

interface LeftSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function LeftSidebar({ isCollapsed, onToggle }: LeftSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);

  // Check if user is Chief Developer or Developer (admin roles)
  const isChiefDeveloper =
    user?.role === "Главный разработчик" || user?.role === "Developer";

  const menuItems = [
    {
      id: "dashboard",
      icon: Home,
      label: "Главная",
      section: "Основное",
      path: "/dashboard/admin",
    },
    {
      id: "services",
      icon: Layers,
      label: "Сервисы",
      section: "Основное",
      path: "/dashboard/admin",
    },
    {
      id: "engineers",
      icon: ClipboardCheck,
      label: "План заданий",
      section: "Основное",
      path: "/dashboard/engineers",
    },
    {
      id: "safety",
      icon: HardHat,
      label: "Охрана труда",
      section: "Основное",
      path: "/dashboard/safety",
    },
    {
      id: "legal",
      icon: Scale,
      label: "Юр. отдел",
      section: "Основное",
      path: "/dashboard/legal",
    },
    {
      id: "secretary",
      icon: Phone,
      label: "Секретарь",
      section: "Основное",
      path: "/dashboard/secretary",
    },
    ...(isChiefDeveloper
      ? [
          {
            id: "security",
            icon: ShieldCheck,
            label: "Безопасность",
            section: "Основное",
            path: "/dashboard/security",
          },
        ]
      : []),
    {
      id: "users",
      icon: Users,
      label: "Пользователи",
      section: "Управление",
      path: "/dashboard/admin/users",
    },
    {
      id: "roles",
      icon: Shield,
      label: "Роли",
      section: "Управление",
      path: "/dashboard/admin/roles",
    },
    {
      id: "analytics",
      icon: BarChart3,
      label: "Аналитика",
      section: "Мониторинг",
      path: "/dashboard/admin/analytics",
    },
    {
      id: "logs",
      icon: FileText,
      label: "Логи",
      section: "Мониторинг",
      path: "/dashboard/admin/logs",
    },
    {
      id: "database",
      icon: Database,
      label: "База данных",
      section: "Система",
      path: "/dashboard/admin/database",
    },
    {
      id: "network",
      icon: Globe,
      label: "Сеть",
      section: "Система",
      path: "/dashboard/admin/network",
    },
    {
      id: "notifications",
      icon: Bell,
      label: "Уведомления",
      section: "Система",
      path: "/dashboard/admin/notifications",
    },
    {
      id: "settings",
      icon: Settings,
      label: "Настройки",
      section: "Система",
      path: "/dashboard/admin/settings",
    },
  ];

  // Determine active item based on current pathname
  const getActiveItem = () => {
    const pathname = location.pathname;
    if (pathname.includes("/secretary")) return "secretary";
    if (pathname.includes("/legal")) return "legal";
    if (pathname.includes("/safety")) return "safety";
    if (pathname.includes("/security")) return "security";
    if (pathname.includes("/engineers")) return "engineers";
    if (pathname.includes("/users")) return "users";
    if (pathname.includes("/roles")) return "roles";
    if (pathname.includes("/analytics")) return "analytics";
    if (pathname.includes("/logs")) return "logs";
    if (pathname.includes("/database")) return "database";
    if (pathname.includes("/network")) return "network";
    if (pathname.includes("/notifications")) return "notifications";
    if (pathname.includes("/settings")) return "settings";
    return "dashboard";
  };

  const [activeItem, setActiveItem] = useState(getActiveItem);

  const groupedItems = menuItems.reduce(
    (acc, item) => {
      if (!acc[item.section]) {
        acc[item.section] = [];
      }
      acc[item.section]!.push(item);
      return acc;
    },
    {} as Record<string, typeof menuItems>,
  );

  const handleItemClick = (item: (typeof menuItems)[0]) => {
    setActiveItem(item.id);
    if (item.path) {
      navigate(item.path);
    }
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-neutral-950/80 backdrop-blur-2xl border-r border-neutral-800/50 transition-all duration-300 z-50`}
      style={{
        width: isCollapsed ? "70px" : "260px",
      }}
    >
      {/* Logo area */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-neutral-800/50">
        {!isCollapsed && (
          <img
            src="/logo-header.png"
            alt="RADONEZH.DEV"
            className="h-8 w-auto"
          />
        )}
        <button
          onClick={onToggle}
          className="p-2 rounded-lg hover:bg-neutral-800/50 transition-colors text-neutral-400 hover:text-white"
        >
          {isCollapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <ChevronLeft className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Menu */}
      <div className="py-4 overflow-y-auto h-[calc(100%-64px)]">
        {Object.entries(groupedItems).map(([section, items]) => (
          <div key={section} className="mb-6">
            {!isCollapsed && (
              <div className="px-4 mb-2 text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                {section}
              </div>
            )}
            {isCollapsed && (
              <div className="h-px w-8 mx-auto my-3 bg-neutral-800/50" />
            )}

            {items.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 transition-all duration-200 group relative ${
                    isCollapsed ? "justify-center" : ""
                  }`}
                  style={{
                    background: isActive
                      ? "rgba(127, 29, 29, 0.2)"
                      : "transparent",
                    borderLeft: isActive
                      ? "3px solid #991B1B"
                      : "3px solid transparent",
                  }}
                >
                  <Icon
                    className="w-5 h-5 flex-shrink-0 transition-colors"
                    style={{ color: isActive ? "#B91C1C" : "#737373" }}
                  />
                  {!isCollapsed && (
                    <span
                      className="text-sm transition-colors"
                      style={{ color: isActive ? "#FFFFFF" : "#737373" }}
                    >
                      {item.label}
                    </span>
                  )}

                  {/* Tooltip when collapsed */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-2 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-sm text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                      {item.label}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </aside>
  );
}
