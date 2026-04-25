import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  User,
  Shield,
  Users,
  Database,
  Server,
  FileText,
  Bell,
  Settings,
  Activity,
  BarChart3,
  Globe,
  Code,
  HardDrive,
  Phone,
  Video,
  Truck,
  Warehouse,
  Briefcase,
  Crown,
  Scale,
  Calculator,
  Radio,
  Monitor,
  TrendingUp,
  Hammer,
  Cog,
  PenTool,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { WaterTile } from "../../components/WaterTile";
import { LeftSidebar } from "../../components/LeftSidebar";
import { RightSidebar } from "../../components/RightSidebar";

export function AdminDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Service tiles configuration
  const serviceTiles = [
    {
      icon: Users,
      title: "Отдел кадров",
      subtitle: "Управление персоналом",
      color: "#7F1D1D",
      status: "online" as const,
      path: "/dashboard/admin/users",
    },
    {
      icon: Database,
      title: "База данных",
      subtitle: "PostgreSQL + Redis",
      color: "#991B1B",
      status: "online" as const,
      path: "/dashboard/admin/database",
    },
    {
      icon: Server,
      title: "Сервисы",
      subtitle: "Микросервисы фирмы",
      color: "#B91C1C",
      status: "online" as const,
      path: "/dashboard/service",
    },
    {
      icon: FileText,
      title: "Документы",
      subtitle: "Управление файлами",
      color: "#7C3AED",
      status: "online" as const,
      path: "/dashboard/storage",
    },
    {
      icon: Bell,
      title: "Уведомления",
      subtitle: "Оповещения системы",
      color: "#F59E0B",
      status: "warning" as const,
      path: "/dashboard/admin/notifications",
    },
    {
      icon: Activity,
      title: "Мониторинг",
      subtitle: "Метрики и логи",
      color: "#22C55E",
      status: "online" as const,
      path: "/dashboard/admin/logs",
    },
    {
      icon: BarChart3,
      title: "Аналитика",
      subtitle: "Отчеты и графики",
      color: "#3B82F6",
      status: "online" as const,
      path: "/dashboard/admin/analytics",
    },
    {
      icon: Globe,
      title: "Сеть",
      subtitle: "API и прокси",
      color: "#0EA5E9",
      status: "online" as const,
      path: "/dashboard/network",
    },
    {
      icon: Settings,
      title: "Настройки",
      subtitle: "Конфигурация",
      color: "#6B7280",
      status: "online" as const,
      path: "/dashboard/admin/settings",
    },
    {
      icon: Shield,
      title: "Безопасность",
      subtitle: "SSL + JWT + RBAC",
      color: "#EF4444",
      status: "online" as const,
      path: "/dashboard/security",
    },
    {
      icon: Code,
      title: "Developer",
      subtitle: "Панель админа",
      color: "#DC2626",
      status: "online" as const,
      path: "/dashboard/admin/developer",
    },
    {
      icon: HardDrive,
      title: "Хранилище",
      subtitle: "Файлы и бэкапы",
      color: "#8B5CF6",
      status: "online" as const,
      path: "/dashboard/storage",
    },
    {
      icon: Warehouse,
      title: "Склад",
      subtitle: "Управление запасами",
      color: "#059669",
      status: "online" as const,
      path: "/dashboard/warehouse",
    },
    {
      icon: Truck,
      title: "Транспорт",
      subtitle: "Логистика",
      color: "#0891B2",
      status: "online" as const,
    },
    {
      icon: Briefcase,
      title: "ПТС",
      subtitle: "Производственный отдел",
      color: "#D97706",
      status: "online" as const,
      path: "/dashboard/pts",
    },
    {
      icon: PenTool,
      title: "Проектировщик",
      subtitle: "Чертежи и проекты",
      color: "#7C3AED",
      status: "online" as const,
      path: "/dashboard/designer",
    },
    {
      icon: Crown,
      title: "Президент",
      subtitle: "Высшее руководство",
      color: "#CA8A04",
      status: "online" as const,
      path: "/dashboard/president",
    },
    {
      icon: Phone,
      title: "Секретарь",
      subtitle: "Администрирование",
      color: "#475569",
      status: "online" as const,
      path: "/dashboard/secretary",
    },
    {
      icon: Scale,
      title: "Юридический отдел",
      subtitle: "Правовые вопросы",
      color: "#1D4ED8",
      status: "online" as const,
      path: "/dashboard/legal",
    },
    {
      icon: ShieldCheck,
      title: "Охрана труда",
      subtitle: "Безопасность",
      color: "#DC2626",
      status: "online" as const,
      path: "/dashboard/safety",
    },
    {
      icon: Calculator,
      title: "Бухгалтерия",
      subtitle: "Финансы",
      color: "#16A34A",
      status: "online" as const,
      path: "/dashboard/accounting",
    },
    {
      icon: Radio,
      title: "Диспетчера",
      subtitle: "Диспетчерская",
      color: "#9333EA",
      status: "online" as const,
      path: "/dashboard/dispatcher",
    },
    {
      icon: Monitor,
      title: "ЕДС",
      subtitle: "Единая служба",
      color: "#0284C7",
      status: "online" as const,
      path: "/dashboard/eds",
    },
    {
      icon: TrendingUp,
      title: "Маркетинг",
      subtitle: "Продвижение",
      color: "#EA580C",
      status: "online" as const,
      path: "/dashboard/marketing",
    },
    {
      icon: Server,
      title: "Сисадмины",
      subtitle: "IT инфраструктура",
      color: "#0D9488",
      status: "online" as const,
      path: "/dashboard/sysadmin",
    },
    {
      icon: GraduationCap,
      title: "ОБУЧЕНИЕ",
      subtitle: "Тренинги и материалы",
      color: "#F97316",
      status: "online" as const,
      path: "/dashboard/admin/training",
    },
    {
      icon: Hammer,
      title: "Сервис",
      subtitle: "Обслуживание",
      color: "#C2410C",
      status: "online" as const,
      path: "/dashboard/service",
    },
    {
      icon: Cog,
      title: "Сервис рук.",
      subtitle: "Управление сервисом",
      color: "#713F12",
      status: "online" as const,
      path: "/dashboard/service-chief",
    },
    {
      icon: Video,
      title: "Охрана",
      subtitle: "Физ. охрана",
      color: "#991B1B",
      status: "online" as const,
      path: "/dashboard/security",
    },
  ];

  if (!user) {
    return null;
  }

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      {/* Background layers */}
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <ParticleBackground />

      {/* Left Sidebar */}
      <LeftSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Right Sidebar */}
      <RightSidebar />

      {/* Main Content */}
      <div
        className="relative transition-all duration-300"
        style={{
          zIndex: 35,
          marginLeft: sidebarCollapsed ? "70px" : "260px",
          marginRight: "320px",
        }}
      >
        {/* Header */}
        <header className="sticky top-0 h-16 bg-neutral-950/70 backdrop-blur-2xl border-b border-neutral-800/50 flex items-center justify-between px-6 z-40">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-white">Панель управления</h1>
            <div className="h-5 w-px bg-neutral-800" />
            <div className="flex items-center gap-2 px-3 py-1.5 bg-red-950/30 border border-red-900/40 rounded-lg">
              <Shield className="w-4 h-4" style={{ color: "#B91C1C" }} />
              <span
                className="text-sm font-medium"
                style={{ color: "#B91C1C" }}
              >
                Developer
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/profile")}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:ring-2 hover:ring-white/30 transition-all cursor-pointer"
                style={{
                  background:
                    "linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%)",
                }}
              >
                <User className="w-4 h-4 text-white" />
              </button>
              <button
                onClick={() => navigate("/profile")}
                className="text-sm text-white font-medium hover:text-red-300 transition-colors cursor-pointer"
              >
                {user.username}
              </button>
            </div>
            <button
              onClick={handleLogout}
              className="btn-secondary flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="p-6">
          {/* Welcome Banner */}
          <div
            className="mb-8 p-6 rounded-2xl border"
            style={{
              background:
                "linear-gradient(135deg, rgba(127, 29, 29, 0.15) 0%, rgba(153, 27, 27, 0.08) 100%)",
              borderColor: "rgba(127, 29, 29, 0.3)",
            }}
          >
            <div className="flex items-center gap-4 mb-3">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%)",
                }}
              >
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">
                  Добро пожаловать, {user.username}!
                </h2>
                <p className="text-neutral-400">
                  Полный доступ ко всем сервисам и управлению системой
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-green-400">Система работает</span>
              </div>
              <span className="text-neutral-600">|</span>
              <span className="text-neutral-400">
                {serviceTiles.length} сервисов
              </span>
              <span className="text-neutral-600">|</span>
              <span className="text-neutral-400">Все системы активны</span>
            </div>
          </div>

          {/* Service Tiles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {serviceTiles.map((tile, index) => (
              <div
                key={tile.title}
                className="animate-slide-up cursor-pointer"
                style={{
                  animationDelay: `${index * 0.05}s`,
                  animationFillMode: "backwards",
                  zIndex: 100,
                  pointerEvents: "auto" as const,
                }}
                onClick={() => {
                  const path = (tile as any).path;
                  if (path) {
                    navigate(path);
                    return;
                  }

                  if (index === 13) {
                    navigate("/dashboard/transport");
                  }
                }}
              >
                <WaterTile
                  icon={tile.icon}
                  title={tile.title}
                  subtitle={tile.subtitle}
                  color={tile.color}
                  status={tile.status}
                />
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
