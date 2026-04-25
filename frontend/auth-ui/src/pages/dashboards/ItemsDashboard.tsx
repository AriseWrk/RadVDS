import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Cable,
  Video,
  Monitor,
  Code,
  Shield,
  Home,
  LogOut,
  Package,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";
import { WaterTile } from "../../components/WaterTile";

type ItemCategory = "cable" | "video" | "os" | "software" | "access";

interface ItemTile {
  id: ItemCategory;
  title: string;
  subtitle: string;
  color: string;
  status: "online" | "warning";
  stats: Array<{ label: string; value: string }>;
  description: string;
}

const itemTiles: ItemTile[] = [
  {
    id: "cable",
    title: "Кабель",
    subtitle: "Сетевые и силовые кабели",
    color: "#059669",
    status: "online",
    description:
      "Управление кабельной продукцией: сетевые кабели, силовые провода, оптика и аксессуары.",
    stats: [
      { label: "Позиций", value: "456" },
      { label: "В наличии", value: "12 340 м" },
      { label: "Низкий остаток", value: "8" },
    ],
  },
  {
    id: "video",
    title: "Видео",
    subtitle: "Камеры и оборудование",
    color: "#2563EB",
    status: "online",
    description:
      "Видеооборудование: камеры наблюдения, видеорегистраторы, мониторы и системы видеонаблюдения.",
    stats: [
      { label: "Камер", value: "234" },
      { label: "Активных систем", value: "45" },
      { label: "Требуют обслуживания", value: "12" },
    ],
  },
  {
    id: "os",
    title: "ОС",
    subtitle: "Операционные системы",
    color: "#7C3AED",
    status: "online",
    description:
      "Лицензии операционных систем: Windows, Linux, macOS и специализированные ОС.",
    stats: [
      { label: "Лицензий", value: "1 567" },
      { label: "Активных", value: "1 423" },
      { label: "Истекают", value: "23" },
    ],
  },
  {
    id: "software",
    title: "ПС",
    subtitle: "Программное обеспечение",
    color: "#F59E0B",
    status: "warning",
    description:
      "Программное обеспечение: офисные пакеты, антивирусы, специализированные программы и утилиты.",
    stats: [
      { label: "Программ", value: "89" },
      { label: "Лицензий", value: "3 456" },
      { label: "Просроченных", value: "15" },
    ],
  },
  {
    id: "access",
    title: "СКУД",
    subtitle: "Система контроля доступа",
    color: "#DC2626",
    status: "online",
    description:
      "Компоненты СКУД: контроллеры, считыватели, замки, ПО управления доступом и интеграция.",
    stats: [
      { label: "Контроллеров", value: "78" },
      { label: "Считывателей", value: "234" },
      { label: "Активных точек", value: "156" },
    ],
  },
];

const sectionIcons = {
  cable: Cable,
  video: Video,
  os: Monitor,
  software: Code,
  access: Shield,
};

const sectionLabels: Record<ItemCategory, string> = {
  cable: "Кабель",
  video: "Видео",
  os: "ОС",
  software: "ПС",
  access: "СКУД",
};

export function ItemsDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState<ItemCategory>("cable");

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const activeTile = useMemo(
    () => itemTiles.find((tile) => tile.id === activeSection) ?? itemTiles[0],
    [activeSection],
  );

  const totalItems = itemTiles.reduce((sum, tile) => {
    const primaryValue = Number(tile.stats[0]?.value.replace(/\s/g, ""));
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
            "radial-gradient(circle at top right, rgba(5, 150, 105, 0.18) 0%, rgba(0, 0, 0, 0) 30%), radial-gradient(circle at bottom left, rgba(34, 197, 94, 0.12) 0%, rgba(0, 0, 0, 0) 28%)",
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
                  onClick={() => navigate("/dashboard/warehouse")}
                  className="rounded-lg p-2 transition-colors hover:bg-neutral-800/50"
                  title="На склад"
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
                  <h1 className="text-lg font-semibold text-white">Товары</h1>
                  <p className="text-xs text-neutral-500">
                    Управление товарами и категориями
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden rounded-xl border border-emerald-900/60 bg-emerald-950/20 px-3 py-2 text-sm text-emerald-300 md:block">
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
          <div className="mb-8 rounded-3xl border border-emerald-900/30 bg-gradient-to-br from-emerald-950/30 via-neutral-950/80 to-black p-6">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-900/40 bg-emerald-950/20 px-3 py-1 text-xs font-medium text-emerald-300">
                  <Package className="h-3.5 w-3.5" />
                  Центр управления товарами
                </div>
                <h2 className="text-3xl font-bold text-white">
                  Управление номенклатурой склада
                </h2>
                <p className="mt-2 max-w-3xl text-sm text-neutral-400">
                  Категории товаров: кабельная продукция, видеооборудование,
                  операционные системы, программное обеспечение и системы
                  контроля доступа.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Категорий</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {itemTiles.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">
                    Выбранная категория
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {sectionLabels[activeSection]}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Всего позиций</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {totalItems.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-5">
            {itemTiles.map((tile, index) => (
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
                onClick={() => {
                  if (tile.id === "cable") {
                    navigate("/dashboard/warehouse/items/cable");
                  } else if (tile.id === "video") {
                    navigate("/dashboard/warehouse/items/video");
                  } else {
                    setActiveSection(tile.id);
                  }
                }}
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
                  onClick={() => navigate("/dashboard/warehouse/items/cable")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">
                      Кабельная продукция
                    </p>
                    <p className="text-xs text-neutral-500">
                      Сетевые и силовые кабели
                    </p>
                  </div>
                  <Cable className="h-5 w-5 text-emerald-400" />
                </button>

                <button
                  onClick={() => navigate("/dashboard/warehouse/items/video")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">Видеооборудование</p>
                    <p className="text-xs text-neutral-500">
                      Камеры и системы наблюдения
                    </p>
                  </div>
                  <Video className="h-5 w-5 text-blue-400" />
                </button>

                <button
                  onClick={() => setActiveSection("os")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">
                      Операционные системы
                    </p>
                    <p className="text-xs text-neutral-500">Лицензии ОС</p>
                  </div>
                  <Monitor className="h-5 w-5 text-purple-400" />
                </button>

                <button
                  onClick={() => setActiveSection("software")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">
                      Программное обеспечение
                    </p>
                    <p className="text-xs text-neutral-500">ПО и лицензии</p>
                  </div>
                  <Code className="h-5 w-5 text-amber-400" />
                </button>

                <button
                  onClick={() => setActiveSection("access")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">СКУД</p>
                    <p className="text-xs text-neutral-500">
                      Система контроля доступа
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
            © 2026 RADONEZH.DEV — Товары
          </div>
        </footer>
      </div>
    </div>
  );
}
