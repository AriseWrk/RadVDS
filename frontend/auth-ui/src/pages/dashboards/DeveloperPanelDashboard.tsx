import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Bell,
  Database,
  FileText,
  Globe,
  Home,
  LogOut,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { LeftSidebar } from "../../components/LeftSidebar";
import { ParticleBackground } from "../../components/ParticleBackground";
import { WaterTile } from "../../components/WaterTile";
import { useAuthStore } from "../../services/authStore";

const adminTools = [
  {
    title: "Пользователи",
    subtitle: "Управление учётными записями и доступами",
    icon: Users,
    color: "#B91C1C",
    status: "online" as const,
    path: "/dashboard/admin/users",
    metricLabel: "Раздел",
    metricValue: "IAM",
  },
  {
    title: "Роли",
    subtitle: "RBAC, права и матрица доступов",
    icon: Shield,
    color: "#DC2626",
    status: "online" as const,
    path: "/dashboard/admin/roles",
    metricLabel: "Контур",
    metricValue: "RBAC",
  },
  {
    title: "Аналитика",
    subtitle: "Сводки по системе и пользовательской активности",
    icon: Activity,
    color: "#2563EB",
    status: "online" as const,
    path: "/dashboard/admin/analytics",
    metricLabel: "Срез",
    metricValue: "Live",
  },
  {
    title: "Логи",
    subtitle: "Журналы событий и диагностика",
    icon: FileText,
    color: "#7C3AED",
    status: "online" as const,
    path: "/dashboard/admin/logs",
    metricLabel: "Источник",
    metricValue: "Audit",
  },
  {
    title: "База данных",
    subtitle: "Состояние PostgreSQL, health и индексы",
    icon: Database,
    color: "#0F766E",
    status: "online" as const,
    path: "/dashboard/admin/database",
    metricLabel: "Слой",
    metricValue: "Data",
  },
  {
    title: "Сеть",
    subtitle: "Статус API, прокси и топология",
    icon: Globe,
    color: "#0284C7",
    status: "online" as const,
    path: "/dashboard/admin/network",
    metricLabel: "Edge",
    metricValue: "Mesh",
  },
  {
    title: "Уведомления",
    subtitle: "Рассылка, алерты и входящие события",
    icon: Bell,
    color: "#D97706",
    status: "warning" as const,
    path: "/dashboard/admin/notifications",
    metricLabel: "Шина",
    metricValue: "Alert",
  },
  {
    title: "Настройки",
    subtitle: "Системная конфигурация и backup-параметры",
    icon: Settings,
    color: "#6B7280",
    status: "online" as const,
    path: "/dashboard/admin/settings",
    metricLabel: "Config",
    metricValue: "Core",
  },
];

export function DeveloperPanelDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const warningCount = useMemo(
    () => adminTools.filter((tool) => tool.status !== "online").length,
    [],
  );

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (!user) {
    return null;
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <ParticleBackground />

      <LeftSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div
        className="relative transition-all duration-300"
        style={{ zIndex: 20, marginLeft: sidebarCollapsed ? "70px" : "260px" }}
      >
        <header className="border-b border-neutral-800/50 bg-neutral-950/70 backdrop-blur-2xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/dashboard/admin")}
                className="rounded-lg p-2 transition-colors hover:bg-neutral-800/50"
                title="На главный дашборд"
              >
                <Home className="h-5 w-5 text-neutral-400" />
              </button>
              <img
                src="/logo-header.png"
                alt="RADONEZH.DEV"
                className="h-10 w-auto"
              />
              <div className="h-6 w-px bg-neutral-800" />
              <div>
                <h1 className="text-lg font-semibold text-white">
                  Developer панель админа
                </h1>
                <p className="text-xs text-neutral-500">
                  Быстрый вход во все инженерные и административные разделы
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden rounded-xl border border-red-900/40 bg-red-950/20 px-3 py-2 text-sm text-red-200 md:block">
                {user.username}
              </div>
              <button
                onClick={handleLogout}
                className="btn-secondary flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Выйти
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <section className="mb-8 rounded-3xl border border-red-900/30 bg-gradient-to-br from-red-950/30 via-neutral-950/80 to-black p-6">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-900/40 bg-red-950/20 px-3 py-1 text-xs font-medium text-red-300">
                  <Shield className="h-3.5 w-3.5" />
                  Admin Control Surface
                </div>
                <h2 className="text-3xl font-bold text-white">
                  Центр управления developer-инструментами
                </h2>
                <p className="mt-2 max-w-3xl text-sm text-neutral-400">
                  Отсюда можно перейти в пользователей, роли, логи, аналитику,
                  сеть, базу данных, уведомления и настройки без возврата на
                  общий дашборд.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Инструментов</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {adminTools.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Online</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {adminTools.length - warningCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Warnings</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {warningCount}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {adminTools.map((tool, index) => (
              <button
                key={tool.path}
                onClick={() => navigate(tool.path)}
                className="animate-slide-up text-left"
                style={{
                  animationDelay: `${index * 0.05}s`,
                  animationFillMode: "backwards",
                }}
              >
                <div className="relative">
                  <WaterTile
                    icon={tool.icon}
                    title={tool.title}
                    subtitle={tool.subtitle}
                    color={tool.color}
                    status={tool.status}
                  />
                  <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl border border-black/20 bg-black/35 px-3 py-2 backdrop-blur-sm">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                        {tool.metricLabel}
                      </p>
                      <p className="text-sm font-medium text-white">
                        {tool.metricValue}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-neutral-300" />
                  </div>
                </div>
              </button>
            ))}
          </section>
        </main>
      </div>
    </div>
  );
}
