import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Video,
  Home,
  LogOut,
  Package,
  Monitor,
  Server,
  Package2,
  ArrowRight,
  ArrowLeft,
  Edit,
  Search,
  X,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";

type VideoCategory = "recorders" | "cameras" | "network" | "consumables";

interface VideoItem {
  id: string;
  name: string;
  description: string;
  stock: number;
  unit: string;
  color: string;
  status: "available" | "low" | "out";
}

interface VideoCategoryTile {
  id: VideoCategory;
  title: string;
  subtitle: string;
  color: string;
  status: "online" | "warning";
  icon: any;
}

const videoCategoriesData: Record<VideoCategory, VideoCategoryTile> = {
  recorders: {
    id: "recorders",
    title: "Видеорегистраторы",
    subtitle: "DVR и NVR системы",
    color: "#2563EB",
    status: "online",
    icon: Monitor,
  },
  cameras: {
    id: "cameras",
    title: "Видеокамеры",
    subtitle: "IP и аналоговые камеры",
    color: "#0891B2",
    status: "online",
    icon: Video,
  },
  network: {
    id: "network",
    title: "Сетевое оборудование",
    subtitle: "Коммутаторы и PoE",
    color: "#059669",
    status: "online",
    icon: Server,
  },
  consumables: {
    id: "consumables",
    title: "Расходники",
    subtitle: "Кабели и аксессуары",
    color: "#F59E0B",
    status: "warning",
    icon: Package2,
  },
};

const videoItemsData: Record<VideoCategory, VideoItem[]> = {
  recorders: [
    {
      id: "hikvision_4ch",
      name: "Hikvision DS-7104NI-Q1",
      description: "NVR 4-канальный PoE",
      stock: 12,
      unit: "шт",
      color: "#2563EB",
      status: "available",
    },
    {
      id: "uniview_8ch",
      name: "Uniview NVR301-04S3",
      description: "NVR 8-канальный",
      stock: 8,
      unit: "шт",
      color: "#2563EB",
      status: "available",
    },
    {
      id: "dahua_16ch",
      name: "Dahua DHI-NVR4116HS-4KS2",
      description: "NVR 16-канальный",
      stock: 5,
      unit: "шт",
      color: "#2563EB",
      status: "low",
    },
    {
      id: "axis_compact",
      name: "Axis Companion Box",
      description: "Компактный видеорегистратор",
      stock: 15,
      unit: "шт",
      color: "#2563EB",
      status: "available",
    },
    {
      id: "bosch_dvr",
      name: "Bosch DIVAR network 3000",
      description: "DVR сетевой",
      stock: 4,
      unit: "шт",
      color: "#2563EB",
      status: "low",
    },
    {
      id: "samsung_nvr",
      name: "Samsung XRN-810",
      description: "NVR 64-канальный",
      stock: 2,
      unit: "шт",
      color: "#2563EB",
      status: "out",
    },
    {
      id: "vivotek_nvr",
      name: "Vivotek ND8413",
      description: "NVR 4K 8-канальный",
      stock: 9,
      unit: "шт",
      color: "#2563EB",
      status: "available",
    },
    {
      id: "honeywell_dvr",
      name: "Honeywell CCS HD3",
      description: "Гибридный видеорегистратор",
      stock: 6,
      unit: "шт",
      color: "#2563EB",
      status: "available",
    },
    {
      id: "sony_dvr",
      name: "Sony EVI-HD3V",
      description: "Профессиональный видеорегистратор",
      stock: 3,
      unit: "шт",
      color: "#2563EB",
      status: "low",
    },
    {
      id: "milestone_nvr",
      name: "Milestone XProtect Express",
      description: "Программное решение NVR",
      stock: 20,
      unit: "лиц",
      color: "#2563EB",
      status: "available",
    },
  ],
  cameras: [
    {
      id: "hikvision_turbo",
      name: "Hikvision DS-2CE16D0T-IRF",
      description: "TurboHD камера 2MP",
      stock: 45,
      unit: "шт",
      color: "#0891B2",
      status: "available",
    },
    {
      id: "uniview_ip",
      name: "Uniview IPC322SR-DVSPZ",
      description: "IP камера 2MP варифокал",
      stock: 28,
      unit: "шт",
      color: "#0891B2",
      status: "available",
    },
    {
      id: "dahua_4mp",
      name: "Dahua IPC-HFW4433C-A",
      description: "IP камера 4MP ColorVu",
      stock: 18,
      unit: "шт",
      color: "#0891B2",
      status: "available",
    },
    {
      id: "axis_dome",
      name: "Axis P3245-V",
      description: "IP купольная камера Full HD",
      stock: 12,
      unit: "шт",
      color: "#0891B2",
      status: "available",
    },
    {
      id: "sony_box",
      name: "Sony SNC-VB770",
      description: "IP камера в корпусе",
      stock: 7,
      unit: "шт",
      color: "#0891B2",
      status: "available",
    },
    {
      id: "vivotek_compact",
      name: "Vivotek IB8360-HT",
      description: "IP компактная камера",
      stock: 35,
      unit: "шт",
      color: "#0891B2",
      status: "available",
    },
    {
      id: "bosch_lowlight",
      name: "Bosch DINION 7000",
      description: "IP камера низкое освещение",
      stock: 9,
      unit: "шт",
      color: "#0891B2",
      status: "available",
    },
    {
      id: "hikvision_ptz",
      name: "Hikvision DS-2AF7285-A",
      description: "Поворотная камера PTZ",
      stock: 5,
      unit: "шт",
      color: "#0891B2",
      status: "low",
    },
    {
      id: "dahua_thermal",
      name: "Dahua TPC-BF5421-T",
      description: "Тепловизионная камера",
      stock: 3,
      unit: "шт",
      color: "#0891B2",
      status: "low",
    },
    {
      id: "uniview_fisheye",
      name: "Uniview IPC322-ER",
      description: "Рыбий глаз panoramic",
      stock: 14,
      unit: "шт",
      color: "#0891B2",
      status: "available",
    },
  ],
  network: [
    {
      id: "poe_switch_8",
      name: "Hikvision DS-3E0109P-E",
      description: "PoE коммутатор 8 портов",
      stock: 22,
      unit: "шт",
      color: "#059669",
      status: "available",
    },
    {
      id: "poe_switch_16",
      name: "Uniview NSW2010-16T160",
      description: "PoE коммутатор 16 портов",
      stock: 14,
      unit: "шт",
      color: "#059669",
      status: "available",
    },
    {
      id: "managed_switch",
      name: "Dahua DH-CS4009P-E",
      description: "Управляемый PoE коммутатор",
      stock: 8,
      unit: "шт",
      color: "#059669",
      status: "available",
    },
    {
      id: "media_converter",
      name: "Axis T8134",
      description: "Медиаконвертер оптика-медь",
      stock: 11,
      unit: "шт",
      color: "#059669",
      status: "available",
    },
    {
      id: "fiber_switch",
      name: "Bosch DFS-101-24G-SFP",
      description: "Оптический коммутатор",
      stock: 4,
      unit: "шт",
      color: "#059669",
      status: "low",
    },
    {
      id: "splitter_poe",
      name: "Hikvision DS-1200P",
      description: "PoE сплиттер",
      stock: 35,
      unit: "шт",
      color: "#059669",
      status: "available",
    },
    {
      id: "injector_poe",
      name: "Uniview NSW2010-POWER",
      description: "PoE инжектор 65W",
      stock: 28,
      unit: "шт",
      color: "#059669",
      status: "available",
    },
    {
      id: "fiber_media",
      name: "Dahua LR1002-1ES",
      description: "Приемопередатчик одномодовый",
      stock: 9,
      unit: "шт",
      color: "#059669",
      status: "available",
    },
    {
      id: "firewall_appliance",
      name: "Axis M7014",
      description: "Видеоманагер многопоточный",
      stock: 2,
      unit: "шт",
      color: "#059669",
      status: "out",
    },
    {
      id: "router_industrial",
      name: "Bosch MicroTraffic",
      description: "Промышленный маршрутизатор",
      stock: 6,
      unit: "шт",
      color: "#059669",
      status: "available",
    },
  ],
  consumables: [
    {
      id: "cat6_cable",
      name: "Кабель витая пара CAT6",
      description: "100м бухта FTP",
      stock: 250,
      unit: "м",
      color: "#F59E0B",
      status: "available",
    },
    {
      id: "coax_cable",
      name: "Коаксиальный кабель RG59",
      description: "100м бухта + питание",
      stock: 180,
      unit: "м",
      color: "#F59E0B",
      status: "available",
    },
    {
      id: "fiber_sm",
      name: "Оптический кабель SM",
      description: "Одномодовый 4км",
      stock: 50,
      unit: "км",
      color: "#F59E0B",
      status: "available",
    },
    {
      id: "connector_rj45",
      name: "Коннекторы RJ45",
      description: "UTP коннекторы пакет 100шт",
      stock: 25,
      unit: "пак",
      color: "#F59E0B",
      status: "available",
    },
    {
      id: "connector_bnc",
      name: "Коннекторы BNC",
      description: "BNC для коаксиала пакет 50шт",
      stock: 15,
      unit: "пак",
      color: "#F59E0B",
      status: "available",
    },
    {
      id: "mounting_bracket",
      name: "Кронштейн настенный",
      description: "Универсальный для камер",
      stock: 120,
      unit: "шт",
      color: "#F59E0B",
      status: "available",
    },
    {
      id: "dome_cover",
      name: "Защитные колпаки",
      description: "Для купольных камер",
      stock: 45,
      unit: "шт",
      color: "#F59E0B",
      status: "available",
    },
    {
      id: "poe_splitter_box",
      name: "Распределительная коробка PoE",
      description: "На 4 камеры",
      stock: 18,
      unit: "шт",
      color: "#F59E0B",
      status: "available",
    },
    {
      id: "ups_compact",
      name: "ИБП компактный",
      description: "500VA для видеорегистратора",
      stock: 8,
      unit: "шт",
      color: "#F59E0B",
      status: "low",
    },
    {
      id: "cable_tray",
      name: "Кабельные каналы",
      description: "Пластиковые 2м",
      stock: 300,
      unit: "м",
      color: "#F59E0B",
      status: "available",
    },
  ],
};

export function VideoDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeCategory, setActiveCategory] =
    useState<VideoCategory>("recorders");
  const [selectedItem, setSelectedItem] = useState<VideoItem | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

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

  const filteredItems = useMemo(() => {
    const items = videoItemsData[activeCategory];
    if (!searchQuery.trim()) return items;
    const query = searchQuery.toLowerCase();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query),
    );
  }, [activeCategory, searchQuery]);

  const totalStock = videoItemsData[activeCategory].reduce(
    (sum, item) => sum + item.stock,
    0,
  );

  const activeCategoryData = videoCategoriesData[activeCategory];
  const ActiveIcon = activeCategoryData.icon;

  if (!user) {
    return null;
  }

  return (
    <div className="relative min-h-screen bg-black">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <ParticleBackground />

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
                  <h1 className="text-lg font-semibold text-white">Видео</h1>
                  <p className="text-xs text-neutral-500">
                    Управление видеооборудованием
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden rounded-xl border border-cyan-900/60 bg-cyan-950/20 px-3 py-2 text-sm text-cyan-300 md:block">
                  {user.username}
                </div>
                <button
                  onClick={handleLogout}
                  className="btn-secondary flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" /> Выйти
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 rounded-3xl border border-cyan-900/30 bg-gradient-to-br from-cyan-950/30 via-neutral-950/80 to-black p-6">
            <div className="flex flex-col gap-6">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-900/40 bg-cyan-950/20 px-3 py-1 text-xs font-medium text-cyan-300">
                  <Video className="h-3.5 w-3.5" /> Видеооборудование
                </div>
                <h2 className="text-3xl font-bold text-white">
                  Управление видеосистемой
                </h2>
                <p className="mt-2 max-w-3xl text-sm text-neutral-400">
                  Видеорегистраторы, камеры, сетевое оборудование и расходники
                  для построения систем видеонаблюдения.
                </p>
              </div>

              <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
                {(
                  Object.entries(videoCategoriesData) as Array<
                    [VideoCategory, VideoCategoryTile]
                  >
                ).map(([key, category]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setActiveCategory(key);
                      setSelectedItem(null);
                      setSearchQuery("");
                    }}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      activeCategory === key
                        ? "border-cyan-500 bg-cyan-950/20"
                        : "border-neutral-800 bg-neutral-950/60 hover:bg-neutral-900"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <category.icon className="h-4 w-4" />
                      <h4 className="text-sm font-semibold text-white">
                        {category.title}
                      </h4>
                    </div>
                    <p className="text-xs text-neutral-400">
                      {category.subtitle}
                    </p>
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">
                    Позиций в категории
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {videoItemsData[activeCategory].length}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Общий запас</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {totalStock.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Низкий остаток</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {
                      videoItemsData[activeCategory].filter(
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
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Поиск по названию или описанию..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-neutral-800 bg-neutral-950/60 py-2 pl-10 pr-10 text-white placeholder-neutral-500 transition-colors focus:border-cyan-500 focus:outline-none"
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
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredItems.length === 0 ? (
                  <div className="col-span-full py-12 text-center">
                    <Package className="h-16 w-16 text-neutral-600 mx-auto mb-4" />
                    <p className="text-neutral-400">Оборудование не найдено</p>
                  </div>
                ) : (
                  filteredItems.map((item) => (
                    <div
                      key={item.id}
                      className={`cursor-pointer rounded-2xl border transition-all duration-200 ${selectedItem?.id === item.id ? "border-cyan-500 bg-cyan-950/20" : "border-neutral-800 bg-neutral-950/60 hover:bg-neutral-900"}`}
                      onClick={() => setSelectedItem(item)}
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
              {selectedItem ? (
                <>
                  <div className="mb-5 flex items-center gap-3">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-xl"
                      style={{
                        background: `${activeCategoryData.color}1F`,
                        color: activeCategoryData.color,
                      }}
                    >
                      <ActiveIcon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">
                        {selectedItem.name}
                      </h3>
                      <p className="text-sm text-neutral-500">
                        {selectedItem.description}
                      </p>
                    </div>
                  </div>

                  <div className="mb-6 space-y-4">
                    <div className="rounded-2xl border border-neutral-800 bg-neutral-950/70 p-4">
                      <p className="text-xs text-neutral-500">
                        Текущий остаток
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-white">
                        {selectedItem.stock} {selectedItem.unit}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-neutral-800 bg-neutral-950/70 p-4">
                      <p className="text-xs text-neutral-500">Статус</p>
                      <p
                        className="mt-2 text-lg font-semibold"
                        style={{ color: getStatusColor(selectedItem.status) }}
                      >
                        {getStatusText(selectedItem.status)}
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
                  <Video className="h-16 w-16 text-neutral-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Выберите оборудование
                  </h3>
                  <p className="text-sm text-neutral-400">
                    Кликните на карточку для просмотра деталей и управления
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>

        <footer className="mt-12 border-t border-neutral-800/50 py-6">
          <div className="mx-auto max-w-7xl px-4 text-center text-xs text-neutral-700 sm:px-6 lg:px-8">
            © 2026 RADONEZH.DEV — Видео
          </div>
        </footer>
      </div>
    </div>
  );
}
