import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Cable,
  Home,
  LogOut,
  Package,
  Plus,
  Minus,
  Edit,
  ArrowRight,
  ArrowLeft,
  Search,
  X,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";
import { WaterTile } from "../../components/WaterTile";

interface CableItem {
  id: string;
  name: string;
  description: string;
  stock: number;
  unit: string;
  color: string;
  status: "available" | "low" | "out";
}

const cableItems: CableItem[] = [
  {
    id: "vvgn",
    name: "ВВГ",
    description: "Силовой кабель с медными жилами",
    stock: 1250,
    unit: "м",
    color: "#059669",
    status: "available",
  },
  {
    id: "shvvp",
    name: "ШВВП",
    description: "Шнур соединительный плоский",
    stock: 890,
    unit: "м",
    color: "#2563EB",
    status: "available",
  },
  {
    id: "pvs",
    name: "ПВС",
    description: "Провод соединительный виниловый",
    stock: 567,
    unit: "м",
    color: "#7C3AED",
    status: "available",
  },
  {
    id: "kspv",
    name: "КСПВ",
    description: "Кабель сигнальный плоский",
    stock: 234,
    unit: "м",
    color: "#F59E0B",
    status: "available",
  },
  {
    id: "kspng",
    name: "КСПНГ",
    description: "Кабель сигнальный негорючий",
    stock: 45,
    unit: "м",
    color: "#DC2626",
    status: "low",
  },
  {
    id: "vvp",
    name: "ВВП",
    description: "Провод плоский с ПВХ изоляцией",
    stock: 1234,
    unit: "м",
    color: "#0891B2",
    status: "available",
  },
  {
    id: "pugnp",
    name: "ПУГНП",
    description: "Провод установочный гибкий",
    stock: 789,
    unit: "м",
    color: "#7C2D12",
    status: "available",
  },
  {
    id: "punp",
    name: "ПУНП",
    description: "Провод установочный плоский",
    stock: 12,
    unit: "м",
    color: "#BE123C",
    status: "out",
  },
  {
    id: "avvg",
    name: "АВВГ",
    description: "Силовой кабель с алюминиевыми жилами",
    stock: 345,
    unit: "м",
    color: "#0D9488",
    status: "available",
  },
  {
    id: "sip",
    name: "СИП",
    description: "Самонесущий изолированный провод",
    stock: 678,
    unit: "м",
    color: "#7C3AED",
    status: "available",
  },
];

export function CableDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedCable, setSelectedCable] = useState<CableItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCables = useMemo(() => {
    if (!searchQuery.trim()) return cableItems;
    const query = searchQuery.toLowerCase();
    return cableItems.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query),
    );
  }, [searchQuery]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "#059669";
      case "low":
        return "#D97706";
      case "out":
        return "#DC2626";
      default:
        return "#6B7280";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "available":
        return "В наличии";
      case "low":
        return "Мало";
      case "out":
        return "Отсутствует";
      default:
        return "Неизвестно";
    }
  };

  const totalStock = cableItems.reduce((sum, item) => sum + item.stock, 0);

  if (!user) {
    return null;
  }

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
                  onClick={() => navigate("/dashboard/warehouse/items")}
                  className="rounded-lg p-2 transition-colors hover:bg-neutral-800/50"
                  title="К товарам"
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
                  <h1 className="text-lg font-semibold text-white">Кабель</h1>
                  <p className="text-xs text-neutral-500">
                    Управление кабельной продукцией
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
                  <Cable className="h-3.5 w-3.5" />
                  Кабельная продукция
                </div>
                <h2 className="text-3xl font-bold text-white">
                  Управление кабельной номенклатурой
                </h2>
                <p className="mt-2 max-w-3xl text-sm text-neutral-400">
                  Популярные типы кабелей и проводов. Отслеживайте остатки,
                  управляйте выдачей и поступлением материалов.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Типов кабеля</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {cableItems.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Общий запас</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {totalStock.toLocaleString()} м
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Низкий остаток</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {
                      cableItems.filter(
                        (item) =>
                          item.status === "low" || item.status === "out",
                      ).length
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-xl font-semibold text-white">
                  Номенклатура
                </h3>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Добавить кабель
                </button>
              </div>

              <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  placeholder="Поиск кабеля по названию или типу..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-neutral-800 bg-neutral-950/60 py-2 pl-10 pr-10 text-white placeholder-neutral-500 transition-colors focus:border-emerald-500 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-2">
                {filteredCables.length === 0 ? (
                  <div className="col-span-full py-12 text-center">
                    <Cable className="h-16 w-16 text-neutral-600 mx-auto mb-4" />
                    <p className="text-neutral-400">Кабели не найдены</p>
                  </div>
                ) : (
                  filteredCables.map((item, index) => (
                    <div
                      key={item.id}
                      className={`cursor-pointer rounded-2xl border transition-all duration-200 ${
                        selectedCable?.id === item.id
                          ? "border-emerald-500 bg-emerald-950/20"
                          : "border-neutral-800 bg-neutral-950/60 hover:bg-neutral-900"
                      }`}
                      style={{
                        animationDelay: `${index * 0.05}s`,
                        animationFillMode: "backwards",
                      }}
                      onClick={() => setSelectedCable(item)}
                    >
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-lg font-semibold text-white">
                            {item.name}
                          </h4>
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{
                              backgroundColor: getStatusColor(item.status),
                            }}
                          />
                        </div>
                        <p className="text-sm text-neutral-400 mb-3">
                          {item.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-neutral-500">Остаток</p>
                            <p className="text-lg font-semibold text-white">
                              {item.stock} {item.unit}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-neutral-500">Статус</p>
                            <p
                              className="text-sm font-medium"
                              style={{ color: getStatusColor(item.status) }}
                            >
                              {getStatusText(item.status)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="card p-6">
              {selectedCable ? (
                <>
                  <div className="mb-5 flex items-center gap-3">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-xl"
                      style={{
                        background: `${selectedCable.color}1F`,
                        color: selectedCable.color,
                      }}
                    >
                      <Cable className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">
                        {selectedCable.name}
                      </h3>
                      <p className="text-sm text-neutral-500">
                        {selectedCable.description}
                      </p>
                    </div>
                  </div>

                  <div className="mb-6 space-y-4">
                    <div className="rounded-2xl border border-neutral-800 bg-neutral-950/70 p-4">
                      <p className="text-xs text-neutral-500">
                        Текущий остаток
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {selectedCable.stock} {selectedCable.unit}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-950/70 p-4">
                      <p className="text-xs text-neutral-500">Статус</p>
                      <p
                        className="mt-2 text-lg font-semibold"
                        style={{ color: getStatusColor(selectedCable.status) }}
                      >
                        {getStatusText(selectedCable.status)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900">
                      <div>
                        <p className="font-medium text-white">
                          Выдать со склада
                        </p>
                        <p className="text-xs text-neutral-500">
                          Уменьшить остаток
                        </p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-red-400" />
                    </button>

                    <button className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900">
                      <div>
                        <p className="font-medium text-white">
                          Внести на склад
                        </p>
                        <p className="text-xs text-neutral-500">
                          Увеличить остаток
                        </p>
                      </div>
                      <ArrowLeft className="h-5 w-5 text-green-400" />
                    </button>

                    <button className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900">
                      <div>
                        <p className="font-medium text-white">Редактировать</p>
                        <p className="text-xs text-neutral-500">
                          Изменить параметры
                        </p>
                      </div>
                      <Edit className="h-5 w-5 text-blue-400" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <Cable className="h-16 w-16 text-neutral-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Выберите кабель
                  </h3>
                  <p className="text-sm text-neutral-400">
                    Кликните на карточку кабеля для просмотра деталей и
                    управления
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>

        <footer className="mt-12 border-t border-neutral-800/50 py-6">
          <div className="mx-auto max-w-7xl px-4 text-center text-xs text-neutral-700 sm:px-6 lg:px-8">
            © 2026 RADONEZH.DEV — Кабель
          </div>
        </footer>
      </div>
    </div>
  );
}
