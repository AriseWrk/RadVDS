import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Fuel,
  Home,
  LogOut,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Route,
  Shield,
  Truck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";

type TransportView =
  | "overview"
  | "routes"
  | "fleet"
  | "drivers"
  | "requests"
  | "analytics";

type RouteStatus = "planned" | "loading" | "in_transit" | "completed" | "delayed";
type VehicleStatus = "available" | "on_route" | "maintenance";
type DriverStatus = "on_shift" | "rest" | "vacation";
type RequestPriority = "low" | "medium" | "high";
type RequestStatus = "new" | "scheduled" | "approved";

interface TransportRoute {
  id: string;
  code: string;
  cargo: string;
  origin: string;
  destination: string;
  driverId: string;
  vehicleId: string;
  departure: string;
  eta: string;
  distanceKm: number;
  status: RouteStatus;
  progress: number;
}

interface Vehicle {
  id: string;
  model: string;
  plate: string;
  capacityTons: number;
  fuelLevel: number;
  nextServiceInKm: number;
  status: VehicleStatus;
}

interface Driver {
  id: string;
  name: string;
  phone: string;
  category: string;
  status: DriverStatus;
  rating: number;
  completedTrips: number;
}

interface DeliveryRequest {
  id: string;
  customer: string;
  cargo: string;
  pickup: string;
  destination: string;
  weightTons: number;
  requestedDate: string;
  priority: RequestPriority;
  status: RequestStatus;
}

const STATUS_LABELS: Record<RouteStatus, string> = {
  planned: "Запланирован",
  loading: "Погрузка",
  in_transit: "В пути",
  completed: "Выполнен",
  delayed: "Задержан",
};

const STATUS_COLORS: Record<RouteStatus, string> = {
  planned: "#2563EB",
  loading: "#D97706",
  in_transit: "#0891B2",
  completed: "#16A34A",
  delayed: "#DC2626",
};

const VEHICLE_STATUS_LABELS: Record<VehicleStatus, string> = {
  available: "Свободен",
  on_route: "На маршруте",
  maintenance: "ТО",
};

const VEHICLE_STATUS_COLORS: Record<VehicleStatus, string> = {
  available: "#16A34A",
  on_route: "#0891B2",
  maintenance: "#D97706",
};

const DRIVER_STATUS_LABELS: Record<DriverStatus, string> = {
  on_shift: "На смене",
  rest: "Отдых",
  vacation: "Отпуск",
};

const DRIVER_STATUS_COLORS: Record<DriverStatus, string> = {
  on_shift: "#16A34A",
  rest: "#D97706",
  vacation: "#737373",
};

const REQUEST_PRIORITY_LABELS: Record<RequestPriority, string> = {
  low: "Низкий",
  medium: "Средний",
  high: "Высокий",
};

const REQUEST_PRIORITY_COLORS: Record<RequestPriority, string> = {
  low: "#16A34A",
  medium: "#D97706",
  high: "#DC2626",
};

const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  new: "Новая",
  scheduled: "Запланирована",
  approved: "Подтверждена",
};

const REQUEST_STATUS_COLORS: Record<RequestStatus, string> = {
  new: "#2563EB",
  scheduled: "#D97706",
  approved: "#16A34A",
};

const INITIAL_ROUTES: TransportRoute[] = [
  {
    id: "route-1",
    code: "TR-2041",
    cargo: "Металлоконструкции",
    origin: "Склад Южный",
    destination: "ЖК River Park",
    driverId: "driver-1",
    vehicleId: "vehicle-1",
    departure: "2026-04-19 08:30",
    eta: "2026-04-19 12:00",
    distanceKm: 148,
    status: "in_transit",
    progress: 68,
  },
  {
    id: "route-2",
    code: "TR-2042",
    cargo: "Электрощиты",
    origin: "Производство",
    destination: "БЦ Север",
    driverId: "driver-2",
    vehicleId: "vehicle-2",
    departure: "2026-04-19 10:00",
    eta: "2026-04-19 14:15",
    distanceKm: 96,
    status: "loading",
    progress: 24,
  },
  {
    id: "route-3",
    code: "TR-2043",
    cargo: "Расходники для сервиса",
    origin: "Склад Центральный",
    destination: "Сервисный участок 4",
    driverId: "driver-3",
    vehicleId: "vehicle-3",
    departure: "2026-04-19 07:20",
    eta: "2026-04-19 09:10",
    distanceKm: 44,
    status: "completed",
    progress: 100,
  },
  {
    id: "route-4",
    code: "TR-2044",
    cargo: "Кабель и автоматика",
    origin: "Склад Южный",
    destination: "Технопарк Вега",
    driverId: "driver-4",
    vehicleId: "vehicle-4",
    departure: "2026-04-19 15:00",
    eta: "2026-04-19 18:30",
    distanceKm: 122,
    status: "planned",
    progress: 0,
  },
];

const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: "vehicle-1",
    model: "MAN TGS 18.400",
    plate: "А512КТ 77",
    capacityTons: 18,
    fuelLevel: 62,
    nextServiceInKm: 2400,
    status: "on_route",
  },
  {
    id: "vehicle-2",
    model: "Газель NEXT",
    plate: "Р184МА 77",
    capacityTons: 3.5,
    fuelLevel: 84,
    nextServiceInKm: 780,
    status: "on_route",
  },
  {
    id: "vehicle-3",
    model: "КАМАЗ 5490",
    plate: "М902СЕ 50",
    capacityTons: 20,
    fuelLevel: 48,
    nextServiceInKm: 340,
    status: "maintenance",
  },
  {
    id: "vehicle-4",
    model: "Ford Transit",
    plate: "Х331РК 77",
    capacityTons: 2,
    fuelLevel: 91,
    nextServiceInKm: 4100,
    status: "available",
  },
];

const INITIAL_DRIVERS: Driver[] = [
  {
    id: "driver-1",
    name: "Иван Миронов",
    phone: "+7 (926) 120-44-18",
    category: "CE",
    status: "on_shift",
    rating: 4.9,
    completedTrips: 128,
  },
  {
    id: "driver-2",
    name: "Дмитрий Воронцов",
    phone: "+7 (903) 333-11-07",
    category: "B, C",
    status: "on_shift",
    rating: 4.7,
    completedTrips: 96,
  },
  {
    id: "driver-3",
    name: "Максим Кузнецов",
    phone: "+7 (916) 220-19-92",
    category: "C, CE",
    status: "rest",
    rating: 4.8,
    completedTrips: 143,
  },
  {
    id: "driver-4",
    name: "Алексей Панов",
    phone: "+7 (905) 711-30-88",
    category: "B",
    status: "on_shift",
    rating: 4.6,
    completedTrips: 74,
  },
];

const INITIAL_REQUESTS: DeliveryRequest[] = [
  {
    id: "request-1",
    customer: "Производственный отдел",
    cargo: "Партия шкафов управления",
    pickup: "Цех 2",
    destination: "БЦ Север",
    weightTons: 2.8,
    requestedDate: "2026-04-20",
    priority: "high",
    status: "new",
  },
  {
    id: "request-2",
    customer: "Сервисная служба",
    cargo: "Комплект насосов",
    pickup: "Склад Центральный",
    destination: "Объект Новая Рига",
    weightTons: 1.2,
    requestedDate: "2026-04-21",
    priority: "medium",
    status: "scheduled",
  },
  {
    id: "request-3",
    customer: "ПТО",
    cargo: "Архив чертежей и образцы",
    pickup: "Офис",
    destination: "ЖК River Park",
    weightTons: 0.4,
    requestedDate: "2026-04-20",
    priority: "low",
    status: "approved",
  },
];

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <span
      className="inline-flex rounded-full px-2.5 py-1 text-xs font-medium"
      style={{ color, background: `${color}22` }}
    >
      {text}
    </span>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  color,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="card p-5 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-neutral-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-white">{value}</p>
          <p className="mt-1 text-xs text-neutral-600">{subtitle}</p>
        </div>
        <div
          className="flex h-12 w-12 items-center justify-center rounded-xl"
          style={{ background: `${color}1F`, color }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function SectionCard({
  title,
  icon,
  children,
  actions,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="card p-6 animate-slide-up">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="text-cyan-400">{icon}</div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

function CreateRequestModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (request: Omit<DeliveryRequest, "id" | "status">) => void;
}) {
  const [form, setForm] = useState({
    customer: "",
    cargo: "",
    pickup: "",
    destination: "",
    weightTons: 1,
    requestedDate: "2026-04-20",
    priority: "medium" as RequestPriority,
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Новая заявка на перевозку
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Заявка попадёт в очередь логистики и будет доступна для
              планирования маршрута.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Инициатор
              </label>
              <input
                required
                value={form.customer}
                onChange={(event) =>
                  setForm({ ...form, customer: event.target.value })
                }
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-cyan-700"
                placeholder="Например, Производственный отдел"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Груз
              </label>
              <input
                required
                value={form.cargo}
                onChange={(event) =>
                  setForm({ ...form, cargo: event.target.value })
                }
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-cyan-700"
                placeholder="Что нужно перевезти"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Точка погрузки
              </label>
              <input
                required
                value={form.pickup}
                onChange={(event) =>
                  setForm({ ...form, pickup: event.target.value })
                }
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-cyan-700"
                placeholder="Склад или адрес"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Точка выгрузки
              </label>
              <input
                required
                value={form.destination}
                onChange={(event) =>
                  setForm({ ...form, destination: event.target.value })
                }
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-cyan-700"
                placeholder="Объект или адрес"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Вес, т
              </label>
              <input
                required
                min={0.1}
                step={0.1}
                type="number"
                value={form.weightTons}
                onChange={(event) =>
                  setForm({
                    ...form,
                    weightTons: Number(event.target.value),
                  })
                }
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-cyan-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Дата
              </label>
              <input
                required
                type="date"
                value={form.requestedDate}
                onChange={(event) =>
                  setForm({ ...form, requestedDate: event.target.value })
                }
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-cyan-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-neutral-400">
                Приоритет
              </label>
              <select
                value={form.priority}
                onChange={(event) =>
                  setForm({
                    ...form,
                    priority: event.target.value as RequestPriority,
                  })
                }
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-cyan-700"
              >
                <option value="low">Низкий</option>
                <option value="medium">Средний</option>
                <option value="high">Высокий</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-neutral-800 px-4 py-2 text-sm text-neutral-300 transition-colors hover:bg-neutral-900"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="rounded-xl bg-cyan-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-cyan-600"
            >
              Создать заявку
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TransportDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeView, setActiveView] = useState<TransportView>("overview");
  const [routes, setRoutes] = useState(INITIAL_ROUTES);
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [drivers, setDrivers] = useState(INITIAL_DRIVERS);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (!user) {
    return null;
  }

  const inProgressRoutes = routes.filter(
    (route) => route.status === "loading" || route.status === "in_transit",
  ).length;
  const delayedRoutes = routes.filter((route) => route.status === "delayed").length;
  const availableVehicles = vehicles.filter(
    (vehicle) => vehicle.status === "available",
  ).length;
  const urgentRequests = requests.filter(
    (request) => request.priority === "high" && request.status !== "approved",
  ).length;
  const totalDistance = routes.reduce((sum, route) => sum + route.distanceKm, 0);

  const chartRoutes = Object.entries(STATUS_LABELS).map(([status, label]) => ({
    name: label,
    value: routes.filter((route) => route.status === status).length,
    color: STATUS_COLORS[status as RouteStatus],
  }));

  const chartRequests = ["high", "medium", "low"].map((priority) => ({
    name: REQUEST_PRIORITY_LABELS[priority as RequestPriority],
    value: requests.filter((request) => request.priority === priority).length,
    color: REQUEST_PRIORITY_COLORS[priority as RequestPriority],
  }));

  const tabs: Array<{ id: TransportView; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Обзор", icon: <BarChart3 className="h-4 w-4" /> },
    { id: "routes", label: "Маршруты", icon: <Route className="h-4 w-4" /> },
    { id: "fleet", label: "Автопарк", icon: <Truck className="h-4 w-4" /> },
    { id: "drivers", label: "Водители", icon: <Users className="h-4 w-4" /> },
    { id: "requests", label: "Заявки", icon: <ClipboardList className="h-4 w-4" /> },
    { id: "analytics", label: "Аналитика", icon: <Calendar className="h-4 w-4" /> },
  ];

  const updateRouteStatus = (routeId: string, status: RouteStatus) => {
    setRoutes((currentRoutes) =>
      currentRoutes.map((route) =>
        route.id === routeId
          ? {
              ...route,
              status,
              progress:
                status === "planned"
                  ? 0
                  : status === "loading"
                    ? 25
                    : status === "in_transit"
                      ? Math.max(route.progress, 60)
                      : status === "completed"
                        ? 100
                        : route.progress,
            }
          : route,
      ),
    );
  };

  const updateVehicleStatus = (vehicleId: string, status: VehicleStatus) => {
    setVehicles((currentVehicles) =>
      currentVehicles.map((vehicle) =>
        vehicle.id === vehicleId ? { ...vehicle, status } : vehicle,
      ),
    );
  };

  const updateDriverStatus = (driverId: string, status: DriverStatus) => {
    setDrivers((currentDrivers) =>
      currentDrivers.map((driver) =>
        driver.id === driverId ? { ...driver, status } : driver,
      ),
    );
  };

  const promoteRequest = (requestId: string, status: RequestStatus) => {
    setRequests((currentRequests) =>
      currentRequests.map((request) =>
        request.id === requestId ? { ...request, status } : request,
      ),
    );
  };

  const addRequest = (request: Omit<DeliveryRequest, "id" | "status">) => {
    setRequests((currentRequests) => [
      {
        ...request,
        id: `request-${Date.now()}`,
        status: "new",
      },
      ...currentRequests,
    ]);
    setShowCreateModal(false);
    setActiveView("requests");
  };

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Активные рейсы"
          value={String(inProgressRoutes)}
          subtitle="Погрузка и движение по маршруту"
          icon={<Route className="h-6 w-6" />}
          color="#0891B2"
        />
        <StatCard
          title="Свободный транспорт"
          value={String(availableVehicles)}
          subtitle={`${vehicles.length} единиц в парке`}
          icon={<Truck className="h-6 w-6" />}
          color="#16A34A"
        />
        <StatCard
          title="Срочные заявки"
          value={String(urgentRequests)}
          subtitle="Требуют подтверждения логиста"
          icon={<ClipboardList className="h-6 w-6" />}
          color="#DC2626"
        />
        <StatCard
          title="Пробег по плану"
          value={`${totalDistance} км`}
          subtitle="Суммарно по текущим маршрутам"
          icon={<MapPin className="h-6 w-6" />}
          color="#D97706"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <SectionCard
          title="Контроль рейсов"
          icon={<Route className="h-5 w-5" />}
          actions={
            <button
              onClick={() => setActiveView("routes")}
              className="text-sm text-cyan-400 transition-colors hover:text-cyan-300"
            >
              Открыть все
            </button>
          }
        >
          <div className="space-y-4">
            {routes.slice(0, 3).map((route) => {
              const driver = drivers.find((item) => item.id === route.driverId);
              const vehicle = vehicles.find((item) => item.id === route.vehicleId);
              return (
                <div
                  key={route.id}
                  className="rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4"
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <h4 className="font-semibold text-white">{route.code}</h4>
                        <Badge
                          text={STATUS_LABELS[route.status]}
                          color={STATUS_COLORS[route.status]}
                        />
                      </div>
                      <p className="mt-2 text-sm text-neutral-300">
                        {route.cargo}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {route.origin} {"->"} {route.destination}
                      </p>
                    </div>
                    <div className="grid gap-2 text-sm text-neutral-400 md:grid-cols-3">
                      <div>
                        <p className="text-xs text-neutral-600">Водитель</p>
                        <p className="text-neutral-300">{driver?.name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-600">Авто</p>
                        <p className="text-neutral-300">{vehicle?.plate}</p>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-600">ETA</p>
                        <p className="text-neutral-300">{route.eta}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between text-xs text-neutral-500">
                      <span>Прогресс</span>
                      <span>{route.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-neutral-900">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${route.progress}%`,
                          background: STATUS_COLORS[route.status],
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="Быстрые действия"
          icon={<CheckCircle2 className="h-5 w-5" />}
        >
          <div className="grid gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center justify-between rounded-2xl border border-cyan-900/60 bg-cyan-950/20 px-4 py-3 text-left transition-colors hover:bg-cyan-950/35"
            >
              <div>
                <p className="font-medium text-white">Создать заявку</p>
                <p className="text-xs text-neutral-500">
                  Зарегистрировать новую перевозку
                </p>
              </div>
              <Plus className="h-5 w-5 text-cyan-400" />
            </button>
            <button
              onClick={() => setActiveView("fleet")}
              className="flex items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
            >
              <div>
                <p className="font-medium text-white">Проверить автопарк</p>
                <p className="text-xs text-neutral-500">
                  ТО, топливо и доступность машин
                </p>
              </div>
              <Wrench className="h-5 w-5 text-orange-400" />
            </button>
            <button
              onClick={() => setActiveView("drivers")}
              className="flex items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
            >
              <div>
                <p className="font-medium text-white">Смены водителей</p>
                <p className="text-xs text-neutral-500">
                  Управление статусами смены
                </p>
              </div>
              <Users className="h-5 w-5 text-emerald-400" />
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );

  const renderRoutes = () => (
    <SectionCard
      title="Маршруты и отгрузки"
      icon={<Route className="h-5 w-5" />}
      actions={
        <div className="text-sm text-neutral-500">
          Задержек: <span className="text-red-400">{delayedRoutes}</span>
        </div>
      }
    >
      <div className="space-y-4">
        {routes.map((route) => {
          const driver = drivers.find((item) => item.id === route.driverId);
          const vehicle = vehicles.find((item) => item.id === route.vehicleId);
          return (
            <div
              key={route.id}
              className="rounded-2xl border border-neutral-800 bg-neutral-950/70 p-5"
            >
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h4 className="text-lg font-semibold text-white">
                      {route.code}
                    </h4>
                    <Badge
                      text={STATUS_LABELS[route.status]}
                      color={STATUS_COLORS[route.status]}
                    />
                  </div>
                  <p className="text-sm text-neutral-300">{route.cargo}</p>
                  <div className="grid gap-2 text-sm text-neutral-500 md:grid-cols-2">
                    <p>Погрузка: {route.origin}</p>
                    <p>Выгрузка: {route.destination}</p>
                    <p>Выезд: {route.departure}</p>
                    <p>Ожидаемое прибытие: {route.eta}</p>
                    <p>Водитель: {driver?.name}</p>
                    <p>Транспорт: {vehicle?.model}</p>
                  </div>
                </div>
                <div className="min-w-[220px] rounded-2xl border border-neutral-800 bg-black/30 p-4">
                  <p className="text-xs text-neutral-500">Статус рейса</p>
                  <select
                    value={route.status}
                    onChange={(event) =>
                      updateRouteStatus(
                        route.id,
                        event.target.value as RouteStatus,
                      )
                    }
                    className="mt-2 w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white outline-none transition-colors focus:border-cyan-700"
                  >
                    <option value="planned">Запланирован</option>
                    <option value="loading">Погрузка</option>
                    <option value="in_transit">В пути</option>
                    <option value="completed">Выполнен</option>
                    <option value="delayed">Задержан</option>
                  </select>
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs text-neutral-500">
                      <span>Прогресс</span>
                      <span>{route.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-neutral-900">
                      <div
                        className="h-2 rounded-full"
                        style={{
                          width: `${route.progress}%`,
                          background: STATUS_COLORS[route.status],
                        }}
                      />
                    </div>
                  </div>
                  <p className="mt-4 text-xs text-neutral-500">
                    Дистанция: {route.distanceKm} км
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );

  const renderFleet = () => (
    <SectionCard
      title="Автопарк"
      icon={<Truck className="h-5 w-5" />}
      actions={
        <button
          onClick={() => setVehicles([...vehicles])}
          className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 px-3 py-2 text-sm text-neutral-300 transition-colors hover:bg-neutral-900"
        >
          <RefreshCw className="h-4 w-4" />
          Обновить
        </button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {vehicles.map((vehicle) => (
          <div
            key={vehicle.id}
            className="rounded-2xl border border-neutral-800 bg-neutral-950/70 p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="font-semibold text-white">{vehicle.model}</h4>
                <p className="mt-1 text-sm text-neutral-500">{vehicle.plate}</p>
              </div>
              <Badge
                text={VEHICLE_STATUS_LABELS[vehicle.status]}
                color={VEHICLE_STATUS_COLORS[vehicle.status]}
              />
            </div>

            <div className="mt-4 grid gap-3 text-sm text-neutral-400 md:grid-cols-2">
              <p>Грузоподъёмность: {vehicle.capacityTons} т</p>
              <p>Топливо: {vehicle.fuelLevel}%</p>
              <p>До ТО: {vehicle.nextServiceInKm} км</p>
              <p>
                Риск обслуживания:{" "}
                <span
                  className={
                    vehicle.nextServiceInKm < 500
                      ? "text-orange-400"
                      : "text-neutral-300"
                  }
                >
                  {vehicle.nextServiceInKm < 500 ? "Высокий" : "Нормальный"}
                </span>
              </p>
            </div>

            <div className="mt-4">
              <div className="mb-1 flex items-center justify-between text-xs text-neutral-500">
                <span className="inline-flex items-center gap-1">
                  <Fuel className="h-3.5 w-3.5" />
                  Уровень топлива
                </span>
                <span>{vehicle.fuelLevel}%</span>
              </div>
              <div className="h-2 rounded-full bg-neutral-900">
                <div
                  className="h-2 rounded-full"
                  style={{
                    width: `${vehicle.fuelLevel}%`,
                    background:
                      vehicle.fuelLevel > 50
                        ? "#16A34A"
                        : vehicle.fuelLevel > 25
                          ? "#D97706"
                          : "#DC2626",
                  }}
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs text-neutral-500">
                Состояние машины
              </label>
              <select
                value={vehicle.status}
                onChange={(event) =>
                  updateVehicleStatus(
                    vehicle.id,
                    event.target.value as VehicleStatus,
                  )
                }
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white outline-none transition-colors focus:border-cyan-700"
              >
                <option value="available">Свободен</option>
                <option value="on_route">На маршруте</option>
                <option value="maintenance">ТО</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );

  const renderDrivers = () => (
    <SectionCard title="Водители" icon={<Users className="h-5 w-5" />}>
      <div className="grid gap-4 lg:grid-cols-2">
        {drivers.map((driver) => (
          <div
            key={driver.id}
            className="rounded-2xl border border-neutral-800 bg-neutral-950/70 p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="font-semibold text-white">{driver.name}</h4>
                <p className="mt-1 text-sm text-neutral-500">{driver.phone}</p>
              </div>
              <Badge
                text={DRIVER_STATUS_LABELS[driver.status]}
                color={DRIVER_STATUS_COLORS[driver.status]}
              />
            </div>
            <div className="mt-4 grid gap-3 text-sm text-neutral-400 md:grid-cols-3">
              <p>Категория: {driver.category}</p>
              <p>Рейтинг: {driver.rating}</p>
              <p>Рейсов: {driver.completedTrips}</p>
            </div>
            <div className="mt-4">
              <label className="mb-1 block text-xs text-neutral-500">
                Статус смены
              </label>
              <select
                value={driver.status}
                onChange={(event) =>
                  updateDriverStatus(
                    driver.id,
                    event.target.value as DriverStatus,
                  )
                }
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm text-white outline-none transition-colors focus:border-cyan-700"
              >
                <option value="on_shift">На смене</option>
                <option value="rest">Отдых</option>
                <option value="vacation">Отпуск</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );

  const renderRequests = () => (
    <SectionCard
      title="Заявки на перевозку"
      icon={<ClipboardList className="h-5 w-5" />}
      actions={
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-3 py-2 text-sm text-white transition-colors hover:bg-cyan-600"
        >
          <Plus className="h-4 w-4" />
          Новая заявка
        </button>
      }
    >
      <div className="space-y-4">
        {requests.map((request) => (
          <div
            key={request.id}
            className="rounded-2xl border border-neutral-800 bg-neutral-950/70 p-5"
          >
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h4 className="font-semibold text-white">{request.customer}</h4>
                  <Badge
                    text={REQUEST_PRIORITY_LABELS[request.priority]}
                    color={REQUEST_PRIORITY_COLORS[request.priority]}
                  />
                  <Badge
                    text={REQUEST_STATUS_LABELS[request.status]}
                    color={REQUEST_STATUS_COLORS[request.status]}
                  />
                </div>
                <p className="mt-2 text-sm text-neutral-300">{request.cargo}</p>
                <div className="mt-3 grid gap-2 text-sm text-neutral-500 md:grid-cols-2">
                  <p>Погрузка: {request.pickup}</p>
                  <p>Выгрузка: {request.destination}</p>
                  <p>Вес: {request.weightTons} т</p>
                  <p>Дата: {request.requestedDate}</p>
                </div>
              </div>
              <div className="grid min-w-[220px] gap-2">
                <button
                  onClick={() => promoteRequest(request.id, "scheduled")}
                  className="rounded-xl border border-neutral-800 px-3 py-2 text-sm text-neutral-300 transition-colors hover:bg-neutral-900"
                >
                  В план логиста
                </button>
                <button
                  onClick={() => promoteRequest(request.id, "approved")}
                  className="rounded-xl border border-emerald-900/60 bg-emerald-950/20 px-3 py-2 text-sm text-emerald-300 transition-colors hover:bg-emerald-950/35"
                >
                  Подтвердить
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );

  const renderAnalytics = () => (
    <div className="grid gap-6 xl:grid-cols-2">
      <SectionCard title="Статусы рейсов" icon={<BarChart3 className="h-5 w-5" />}>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartRoutes}>
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
              <XAxis dataKey="name" stroke="#737373" fontSize={12} />
              <YAxis stroke="#737373" fontSize={12} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                contentStyle={{
                  background: "#0a0a0a",
                  border: "1px solid #262626",
                  borderRadius: "12px",
                  color: "#fff",
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {chartRoutes.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      <SectionCard
        title="Приоритеты заявок"
        icon={<Package className="h-5 w-5" />}
      >
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartRequests}
                dataKey="value"
                nameKey="name"
                innerRadius={70}
                outerRadius={105}
                paddingAngle={5}
              >
                {chartRequests.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "#0a0a0a",
                  border: "1px solid #262626",
                  borderRadius: "12px",
                  color: "#fff",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid gap-2">
          {chartRequests.map((entry) => (
            <div
              key={entry.name}
              className="flex items-center justify-between text-sm"
            >
              <div className="flex items-center gap-2 text-neutral-400">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: entry.color }}
                />
                {entry.name}
              </div>
              <span className="text-white">{entry.value}</span>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );

  const renderCurrentView = () => {
    if (activeView === "overview") return renderOverview();
    if (activeView === "routes") return renderRoutes();
    if (activeView === "fleet") return renderFleet();
    if (activeView === "drivers") return renderDrivers();
    if (activeView === "requests") return renderRequests();
    return renderAnalytics();
  };

  return (
    <div className="relative min-h-screen bg-black">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <ParticleBackground />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at top right, rgba(8, 145, 178, 0.18) 0%, rgba(0, 0, 0, 0) 32%), radial-gradient(circle at bottom left, rgba(14, 165, 233, 0.12) 0%, rgba(0, 0, 0, 0) 28%)",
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
                  <h1 className="text-lg font-semibold text-white">
                    Транспорт и логистика
                  </h1>
                  <p className="text-xs text-neutral-500">
                    Маршруты, автопарк, водители и заявки в одном рабочем окне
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
                  <LogOut className="h-4 w-4" />
                  Выйти
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 rounded-3xl border border-cyan-900/30 bg-gradient-to-br from-cyan-950/30 via-neutral-950/80 to-black p-6">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-900/40 bg-cyan-950/20 px-3 py-1 text-xs font-medium text-cyan-300">
                  <Shield className="h-3.5 w-3.5" />
                  Логистический центр
                </div>
                <h2 className="text-3xl font-bold text-white">
                  Оперативное управление доставками
                </h2>
                <p className="mt-2 max-w-3xl text-sm text-neutral-400">
                  Контролируйте загрузку автопарка, меняйте статусы рейсов,
                  подтверждайте заявки подразделений и следите за рисками
                  обслуживания транспорта.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Рейсы сегодня</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {routes.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">На смене</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {
                      drivers.filter((driver) => driver.status === "on_shift")
                        .length
                    }
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Свободные авто</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {availableVehicles}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-all"
                style={{
                  borderColor:
                    activeView === tab.id
                      ? "rgba(8, 145, 178, 0.6)"
                      : "rgba(38, 38, 38, 1)",
                  background:
                    activeView === tab.id
                      ? "rgba(8, 145, 178, 0.16)"
                      : "rgba(10, 10, 10, 0.55)",
                  color: activeView === tab.id ? "#FFFFFF" : "#A3A3A3",
                }}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {renderCurrentView()}
        </main>

        <footer className="mt-12 border-t border-neutral-800/50 py-6">
          <div className="mx-auto max-w-7xl px-4 text-center text-xs text-neutral-700 sm:px-6 lg:px-8">
            © 2026 RADONEZH.DEV — Транспорт и логистика
          </div>
        </footer>
      </div>

      {showCreateModal && (
        <CreateRequestModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={addRequest}
        />
      )}
    </div>
  );
}
