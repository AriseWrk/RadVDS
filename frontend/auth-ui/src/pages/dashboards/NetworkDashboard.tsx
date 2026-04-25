import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Code, Shield, Activity, Server, Home, LogOut } from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";
import { WaterTile } from "../../components/WaterTile";

type NetworkSection = "api" | "proxy" | "monitoring" | "security";

interface NetworkTile {
  id: NetworkSection;
  title: string;
  subtitle: string;
  color: string;
  status: "online" | "warning";
  stats: Array<{ label: string; value: string }>;
  description: string;
}

const networkTiles: NetworkTile[] = [
  {
    id: "api",
    title: "API Gateway",
    subtitle: "Управление API",
    color: "#0EA5E9",
    status: "online",
    description:
      "Центральный шлюз для всех API запросов. Маршрутизация, аутентификация и мониторинг трафика.",
    stats: [
      { label: "Запросов/мин", value: "2 450" },
      { label: "Активных сервисов", value: "8" },
      { label: "Ошибок 5xx", value: "12" },
    ],
  },
  {
    id: "proxy",
    title: "Прокси сервер",
    subtitle: "Балансировка нагрузки",
    color: "#059669",
    status: "online",
    description:
      "Распределение нагрузки между серверами, кэширование и защита от DDoS атак.",
    stats: [
      { label: "Активных соединений", value: "1 234" },
      { label: "Бэкендов онлайн", value: "6/6" },
      { label: "Кэш хитрейт", value: "87%" },
    ],
  },
  {
    id: "monitoring",
    title: "Мониторинг сети",
    subtitle: "Метрики и алерты",
    color: "#D97706",
    status: "warning",
    description:
      "Мониторинг производительности сети, latency, throughput и автоматические алерты.",
    stats: [
      { label: "Активных алертов", value: "3" },
      { label: "Средний latency", value: "45ms" },
      { label: "Uptime", value: "99.8%" },
    ],
  },
  {
    id: "security",
    title: "Сетевая безопасность",
    subtitle: "Firewall и защита",
    color: "#DC2626",
    status: "online",
    description:
      "Мониторинг безопасности сети, firewall правила, обнаружение вторжений и реагирование на угрозы.",
    stats: [
      { label: "Заблокированных атак", value: "156" },
      { label: "Активных правил", value: "89" },
      { label: "Сканирований", value: "24" },
    ],
  },
];

const sectionIcons = {
  api: Code,
  proxy: Server,
  monitoring: Activity,
  security: Shield,
};

const sectionLabels: Record<NetworkSection, string> = {
  api: "API Gateway",
  proxy: "Прокси сервер",
  monitoring: "Мониторинг сети",
  security: "Сетевая безопасность",
};

export function NetworkDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState<NetworkSection>("api");

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const activeTile = useMemo(
    () =>
      networkTiles.find((tile) => tile.id === activeSection) ?? networkTiles[0],
    [activeSection],
  );

  const totalRequests = networkTiles.reduce((sum, tile) => {
    const primaryValue = Number(tile.stats[0]?.value.replaceAll(/\s/g, ""));
    return sum + (Number.isNaN(primaryValue) ? 0 : primaryValue);
  }, 0);

  if (!user) {
    return null;
  }

  const ActiveIcon = sectionIcons[activeSection];

  return (
    <div className="relative min-h-screen bg-black">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <ParticleBackground />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at top right, rgba(14, 165, 233, 0.18) 0%, rgba(0, 0, 0, 0) 30%), radial-gradient(circle at bottom left, rgba(5, 150, 105, 0.12) 0%, rgba(0, 0, 0, 0) 28%)",
          zIndex: 1,
        }}
      />

      <LeftSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div
        className="relative transition-all duration-300"
        style={{ zIndex: 10, marginLeft: sidebarCollapsed ? "70px" : "260px" }}
      >
        <header className="border-b border-neutral-800/50 bg-neutral-950/70 backdrop-blur-2xl">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/dashboard/admin")}
                  className="rounded-lg p-2 transition-colors hover:bg-neutral-800/50"
                  title="На главную"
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
                  <h1 className="text-lg font-semibold text-white">Сеть</h1>
                  <p className="text-xs text-neutral-500">
                    API Gateway, прокси и сетевая инфраструктура
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden rounded-xl border border-sky-900/60 bg-sky-950/20 px-3 py-2 text-sm text-sky-300 md:block">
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
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 rounded-3xl border border-sky-900/30 bg-gradient-to-br from-sky-950/30 via-neutral-950/80 to-black p-6">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-900/40 bg-sky-950/20 px-3 py-1 text-xs font-medium text-sky-300">
                  <Server className="h-3.5 w-3.5" />
                  Центр управления сетью
                </div>
                <h2 className="text-3xl font-bold text-white">
                  Оперативный контроль сетевой инфраструктуры
                </h2>
                <p className="mt-2 max-w-3xl text-sm text-neutral-400">
                  Мониторинг и управление API Gateway, прокси серверами, сетевой
                  безопасностью и метриками производительности.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Компонентов</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {networkTiles.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Выбранный блок</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {sectionLabels[activeSection]}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Запросов в сети</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {totalRequests.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {networkTiles.map((tile, index) => (
              <button
                key={tile.id}
                className="cursor-pointer animate-slide-up rounded-[24px] transition-all duration-200"
                style={{
                  animationDelay: `${index * 0.05}s`,
                  animationFillMode: "backwards",
                  outline:
                    activeSection === tile.id
                      ? `2px solid ${tile.color}`
                      : "2px solid transparent",
                  outlineOffset: "3px",
                }}
                onClick={() => setActiveSection(tile.id)}
              >
                <WaterTile
                  icon={sectionIcons[tile.id]}
                  title={tile.title}
                  subtitle={tile.subtitle}
                  color={tile.color}
                  status={tile.status}
                />
              </button>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="card p-6 animate-slide-up">
              <div className="mb-5 flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{
                    background: `${activeTile.color}1F`,
                    color: activeTile.color,
                  }}
                >
                  <ActiveIcon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    {activeTile.title}
                  </h3>
                  <p className="text-sm text-neutral-500">
                    {activeTile.subtitle}
                  </p>
                </div>
              </div>

              <p className="mb-6 max-w-3xl text-sm leading-6 text-neutral-400">
                {activeTile.description}
              </p>

              <div className="grid gap-4 md:grid-cols-3">
                {activeTile.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-neutral-800 bg-neutral-950/70 p-4"
                  >
                    <p className="text-xs text-neutral-500">{stat.label}</p>
                    <p className="mt-2 text-2xl font-semibold text-white">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6 animate-slide-up">
              <h3 className="mb-5 text-lg font-semibold text-white">
                Быстрые действия
              </h3>

              <div className="space-y-3">
                <button
                  onClick={() => setActiveSection("api")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">
                      Открыть API Gateway
                    </p>
                    <p className="text-xs text-neutral-500">
                      Управление API и маршрутизация
                    </p>
                  </div>
                  <Code className="h-5 w-5 text-sky-400" />
                </button>

                <button
                  onClick={() => setActiveSection("proxy")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">Проверить прокси</p>
                    <p className="text-xs text-neutral-500">
                      Балансировка и кэширование
                    </p>
                  </div>
                  <Server className="h-5 w-5 text-emerald-400" />
                </button>

                <button
                  onClick={() => setActiveSection("monitoring")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">Мониторинг сети</p>
                    <p className="text-xs text-neutral-500">Метрики и алерты</p>
                  </div>
                  <Activity className="h-5 w-5 text-amber-400" />
                </button>

                <button
                  onClick={() => setActiveSection("security")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">
                      Сетевая безопасность
                    </p>
                    <p className="text-xs text-neutral-500">
                      Firewall и защита
                    </p>
                  </div>
                  <Shield className="h-5 w-5 text-red-400" />
                </button>
              </div>
            </div>
          </div>
        </main>

        <footer className="mt-12 border-t border-neutral-800/50 py-6">
          <div className="mx-auto max-w-7xl px-4 text-center text-xs text-neutral-700 sm:px-6 lg:px-8">
            © 2026 RADONEZH.DEV — Сеть
          </div>
        </footer>
      </div>
    </div>
  );
}
