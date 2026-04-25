import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ClipboardList,
  Home,
  LogOut,
  Package,
  Shield,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";
import { WaterTile } from "../../components/WaterTile";

type WarehouseSection = "items" | "inventory" | "incoming" | "outgoing";

interface WarehouseTile {
  id: WarehouseSection;
  title: string;
  subtitle: string;
  color: string;
  status: "online" | "warning";
  stats: Array<{ label: string; value: string }>;
  description: string;
}

const warehouseTiles: WarehouseTile[] = [
  {
    id: "items",
    title: "Управление товарами",
    subtitle: "Карточки, категории и остатки",
    color: "#059669",
    status: "online",
    description:
      "Рабочая зона для контроля номенклатуры, карточек товаров и актуальных остатков по складу.",
    stats: [
      { label: "Позиций", value: "1 248" },
      { label: "Активных SKU", value: "1 196" },
      { label: "Низкий остаток", value: "37" },
    ],
  },
  {
    id: "inventory",
    title: "Инвентаризация",
    subtitle: "Проверка факта и сверка расхождений",
    color: "#D97706",
    status: "warning",
    description:
      "Секция для проведения плановых и внеплановых инвентаризаций, фиксации расхождений и пересчёта остатков.",
    stats: [
      { label: "Открыто проверок", value: "3" },
      { label: "Зон в работе", value: "12" },
      { label: "Расхождений", value: "8" },
    ],
  },
  {
    id: "incoming",
    title: "Приход",
    subtitle: "Поступления, приёмка и размещение",
    color: "#2563EB",
    status: "online",
    description:
      "Управление поступающими партиями: приёмка, контроль документов и размещение товаров по ячейкам хранения.",
    stats: [
      { label: "Поставок сегодня", value: "14" },
      { label: "На приёмке", value: "5" },
      { label: "Ожидается", value: "9" },
    ],
  },
  {
    id: "outgoing",
    title: "Расход",
    subtitle: "Отгрузки, списания и выдача",
    color: "#DC2626",
    status: "online",
    description:
      "Рабочее место для управления отгрузками, внутренней выдачей материалов и списанием складских позиций.",
    stats: [
      { label: "Отгрузок сегодня", value: "21" },
      { label: "На сборке", value: "6" },
      { label: "К выдаче", value: "11" },
    ],
  },
];

const sectionIcons = {
  items: Package,
  inventory: ClipboardList,
  incoming: ArrowDownToLine,
  outgoing: ArrowUpFromLine,
};

const sectionLabels: Record<WarehouseSection, string> = {
  items: "Управление товарами",
  inventory: "Инвентаризация",
  incoming: "Приход",
  outgoing: "Расход",
};

export function WarehouseDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeSection, setActiveSection] = useState<WarehouseSection>("items");

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const activeTile = useMemo(
    () =>
      warehouseTiles.find((tile) => tile.id === activeSection) ??
      warehouseTiles[0],
    [activeSection],
  );

  const totalOperations = warehouseTiles.reduce((sum, tile) => {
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
                  <h1 className="text-lg font-semibold text-white">Склад</h1>
                  <p className="text-xs text-neutral-500">
                    Управление товарами, инвентаризацией, приходом и расходом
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
                  <Shield className="h-3.5 w-3.5" />
                  Центр управления складом
                </div>
                <h2 className="text-3xl font-bold text-white">
                  Оперативный контроль складских процессов
                </h2>
                <p className="mt-2 max-w-3xl text-sm text-neutral-400">
                  Отдельный дашборд для ключевых операций склада. Выбирайте
                  нужный блок и переходите к работе с товарами, инвентаризацией,
                  поступлениями и отгрузками.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Разделов</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {warehouseTiles.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Выбранный блок</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {sectionLabels[activeSection]}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Операций в контуре</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {totalOperations}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {warehouseTiles.map((tile, index) => (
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
                  onClick={() => navigate("/dashboard/warehouse/items")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">Открыть товары</p>
                    <p className="text-xs text-neutral-500">
                      Карточки, категории и остатки
                    </p>
                  </div>
                  <Package className="h-5 w-5 text-emerald-400" />
                </button>

                <button
                  onClick={() => setActiveSection("inventory")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">
                      Проверить инвентаризацию
                    </p>
                    <p className="text-xs text-neutral-500">
                      Сверка факта и расхождений
                    </p>
                  </div>
                  <ClipboardList className="h-5 w-5 text-amber-400" />
                </button>

                <button
                  onClick={() => setActiveSection("incoming")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">Перейти к приходу</p>
                    <p className="text-xs text-neutral-500">
                      Поступления и приёмка
                    </p>
                  </div>
                  <ArrowDownToLine className="h-5 w-5 text-blue-400" />
                </button>

                <button
                  onClick={() => setActiveSection("outgoing")}
                  className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                >
                  <div>
                    <p className="font-medium text-white">Перейти к расходу</p>
                    <p className="text-xs text-neutral-500">
                      Отгрузки, списания и выдача
                    </p>
                  </div>
                  <ArrowUpFromLine className="h-5 w-5 text-red-400" />
                </button>
              </div>
            </div>
          </div>
        </main>

        <footer className="mt-12 border-t border-neutral-800/50 py-6">
          <div className="mx-auto max-w-7xl px-4 text-center text-xs text-neutral-700 sm:px-6 lg:px-8">
            © 2026 RADONEZH.DEV — Склад
          </div>
        </footer>
      </div>
    </div>
  );
}
