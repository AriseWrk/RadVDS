import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Hammer,
  Home,
  Wrench,
  ClipboardList,
  Search,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Clock,
  Phone,
  Mail,
  MapPin,
  Star,
  LogOut,
  User,
  Eye,
  Plus,
  Filter,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Settings,
  Monitor,
  HardDrive,
  Cable,
  Wifi,
  Printer,
  Battery,
  Thermometer,
  Shield,
  FileText,
  BarChart3,
  TrendingUp,
  X,
  Save,
  Loader2,
  Server,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { WaterFlowBackground } from "../../components/WaterFlowBackground";
import { LeftSidebar } from "../../components/LeftSidebar";

// --- Types ---
interface ServiceTicket {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  type: string;
  category: string;
  priority: "low" | "medium" | "high" | "critical";
  status:
    | "open"
    | "assigned"
    | "in_progress"
    | "waiting"
    | "completed"
    | "cancelled";
  location: string;
  requested_by: string;
  assigned_to: string;
  created_at: string;
  updated_at: string;
  due_date: string;
  equipment: string;
}

interface ServiceWorker {
  id: string;
  full_name: string;
  position: string;
  specialization: string;
  status: "available" | "busy" | "off_duty";
  phone: string;
  email: string;
  zone: string;
  rating: number;
  tasks_completed: number;
  tasks_total: number;
}

interface ServiceStats {
  total_tickets: number;
  open_tickets: number;
  in_progress: number;
  completed_today: number;
  overdue: number;
  avg_completion_time: string;
  workers_available: number;
  workers_total: number;
}

interface Equipment {
  id: string;
  name: string;
  type: string;
  status: "online" | "offline" | "warning" | "maintenance";
  location: string;
  last_check: string;
  next_maintenance: string;
  assigned_to: string;
}

// --- Constants ---
const STATUS_COLORS: Record<string, string> = {
  open: "#EF4444",
  assigned: "#F97316",
  in_progress: "#3B82F6",
  waiting: "#F59E0B",
  completed: "#22C55E",
  cancelled: "#737373",
};

const PRIORITY_COLORS: Record<string, string> = {
  critical: "#EF4444",
  high: "#F97316",
  medium: "#F59E0B",
  low: "#22C55E",
};

const EQUIPMENT_STATUS_COLORS: Record<string, string> = {
  online: "#22C55E",
  offline: "#EF4444",
  warning: "#F59E0B",
  maintenance: "#3B82F6",
};

const WORKER_STATUS_COLORS: Record<string, string> = {
  available: "#22C55E",
  busy: "#F59E0B",
  off_duty: "#737373",
};

const WORKER_STATUS_LABELS: Record<string, string> = {
  available: "Свободен",
  busy: "Занят",
  off_duty: "Не на смене",
};

// --- Mock Data ---
const MOCK_TICKETS: ServiceTicket[] = [
  {
    id: "1",
    ticket_number: "SRV-001",
    title: "Замена картриджа принтера",
    description: "Принтер HP LaserJet в кабинете 305 требует замены картриджа",
    type: "Принтеры",
    category: "Обслуживание",
    priority: "low",
    status: "open",
    location: "Каб. 305",
    requested_by: "Иванова А.П.",
    assigned_to: "",
    created_at: "2026-04-09T09:00:00",
    updated_at: "2026-04-09T09:00:00",
    due_date: "2026-04-10T18:00:00",
    equipment: "HP LaserJet Pro M404n",
  },
  {
    id: "2",
    ticket_number: "SRV-002",
    title: "Не работает Wi-Fi в переговорной",
    description:
      "Отсутствует подключение к Wi-Fi сети в переговорной комнате на 2 этаже",
    type: "Сеть",
    category: "Ремонт",
    priority: "high",
    status: "in_progress",
    location: "Переговорная 201",
    requested_by: "Петров С.И.",
    assigned_to: "Сидоров В.М.",
    created_at: "2026-04-09T08:30:00",
    updated_at: "2026-04-09T10:15:00",
    due_date: "2026-04-09T14:00:00",
    equipment: "Ubiquiti U6-Pro",
  },
  {
    id: "3",
    ticket_number: "SRV-003",
    title: "Установка ПО для видеоконференции",
    description: "Установить и настроить Zoom/Teams на ПК в конференц-зале",
    type: "ПО",
    category: "Установка",
    priority: "medium",
    status: "assigned",
    location: "Конференц-зал",
    requested_by: "Козлова Е.В.",
    assigned_to: "Кузнецов А.А.",
    created_at: "2026-04-09T07:45:00",
    updated_at: "2026-04-09T09:30:00",
    due_date: "2026-04-11T12:00:00",
    equipment: "ПК Конференц-зал",
  },
  {
    id: "4",
    ticket_number: "SRV-004",
    title: "Сервер не загружается",
    description: "Файловый сервер не отвечает после плановой перезагрузки",
    type: "Серверы",
    category: "Авария",
    priority: "critical",
    status: "in_progress",
    location: "Серверная",
    requested_by: "Системный мониторинг",
    assigned_to: "Сидоров В.М.",
    created_at: "2026-04-09T06:00:00",
    updated_at: "2026-04-09T10:45:00",
    due_date: "2026-04-09T12:00:00",
    equipment: "Dell PowerEdge R740",
  },
  {
    id: "5",
    ticket_number: "SRV-005",
    title: "Замена мыши и клавиатуры",
    description: "Периферия вышла из строя на рабочем месте бухгалтера",
    type: "Периферия",
    category: "Замена",
    priority: "low",
    status: "completed",
    location: "Бухгалтерия, каб. 210",
    requested_by: "Смирнова О.Н.",
    assigned_to: "Кузнецов А.А.",
    created_at: "2026-04-08T14:00:00",
    updated_at: "2026-04-09T09:00:00",
    due_date: "2026-04-09T18:00:00",
    equipment: "Logitech MK270",
  },
  {
    id: "6",
    ticket_number: "SRV-006",
    title: "Настройка доступа к 1С",
    description: "Новому сотруднику нужен доступ к 1С:Предприятие",
    type: "ПО",
    category: "Настройка",
    priority: "medium",
    status: "waiting",
    location: "Отдел кадров, каб. 115",
    requested_by: "Новикова Т.С.",
    assigned_to: "",
    created_at: "2026-04-09T10:00:00",
    updated_at: "2026-04-09T10:00:00",
    due_date: "2026-04-10T10:00:00",
    equipment: "1С:Предприятие 8.3",
  },
  {
    id: "7",
    ticket_number: "SRV-007",
    title: "Протечка в серверной",
    description: "Обнаружена протечка воды рядом со стойкой №3 в серверной",
    type: "Инфраструктура",
    category: "Авария",
    priority: "critical",
    status: "open",
    location: "Серверная, каб. 001",
    requested_by: "Датчик протечки #12",
    assigned_to: "",
    created_at: "2026-04-09T11:20:00",
    updated_at: "2026-04-09T11:20:00",
    due_date: "2026-04-09T12:00:00",
    equipment: "Стойка №3",
  },
  {
    id: "8",
    ticket_number: "SRV-008",
    title: "Обновление антивирусных баз",
    description:
      "Плановое обновление антивирусных баз на всех рабочих станциях",
    type: "Безопасность",
    category: "Плановое",
    priority: "medium",
    status: "in_progress",
    location: "Все кабинеты",
    requested_by: "Плановое задание",
    assigned_to: "Кузнецов А.А.",
    created_at: "2026-04-09T08:00:00",
    updated_at: "2026-04-09T11:00:00",
    due_date: "2026-04-09T18:00:00",
    equipment: "Kaspersky Endpoint Security",
  },
];

const MOCK_WORKERS: ServiceWorker[] = [
  {
    id: "1",
    full_name: "Сидоров В.М.",
    position: "Старший инженер",
    specialization: "Серверы, сети",
    status: "busy",
    phone: "+7 (999) 123-45-67",
    email: "sidorov@company.ru",
    zone: "Серверная / 2 этаж",
    rating: 4.8,
    tasks_completed: 156,
    tasks_total: 170,
  },
  {
    id: "2",
    full_name: "Кузнецов А.А.",
    position: "Инженер",
    specialization: "ПО, периферия",
    status: "busy",
    phone: "+7 (999) 234-56-78",
    email: "kuznetsov@company.ru",
    zone: "1-3 этажи",
    rating: 4.5,
    tasks_completed: 98,
    tasks_total: 110,
  },
  {
    id: "3",
    full_name: "Морозов Д.К.",
    position: "Техник",
    specialization: "Электрика, кабель",
    status: "available",
    phone: "+7 (999) 345-67-89",
    email: "morozov@company.ru",
    zone: "Все этажи",
    rating: 4.2,
    tasks_completed: 67,
    tasks_total: 75,
  },
  {
    id: "4",
    full_name: "Волков И.С.",
    position: "Инженер",
    specialization: "Видеонаблюдение, СКУД",
    status: "available",
    phone: "+7 (999) 456-78-90",
    email: "volkov@company.ru",
    zone: "Периметр / 1 этаж",
    rating: 4.6,
    tasks_completed: 89,
    tasks_total: 95,
  },
  {
    id: "5",
    full_name: "Лебедев П.А.",
    position: "Младший техник",
    specialization: "Периферия, расходники",
    status: "off_duty",
    phone: "+7 (999) 567-89-01",
    email: "lebedev@company.ru",
    zone: "—",
    rating: 3.9,
    tasks_completed: 45,
    tasks_total: 55,
  },
];

const MOCK_EQUIPMENT: Equipment[] = [
  {
    id: "e1",
    name: "Dell PowerEdge R740",
    type: "Сервер",
    status: "offline",
    location: "Серверная",
    last_check: "2026-04-09T06:00:00",
    next_maintenance: "2026-05-01",
    assigned_to: "Сидоров В.М.",
  },
  {
    id: "e2",
    name: "Ubiquiti U6-Pro (Переговорная)",
    type: "Wi-Fi точка",
    status: "warning",
    location: "Переговорная 201",
    last_check: "2026-04-09T10:00:00",
    next_maintenance: "2026-04-15",
    assigned_to: "Сидоров В.М.",
  },
  {
    id: "e3",
    name: "HP LaserJet Pro M404n",
    type: "Принтер",
    status: "online",
    location: "Каб. 305",
    last_check: "2026-04-09T08:00:00",
    next_maintenance: "2026-04-20",
    assigned_to: "Кузнецов А.А.",
  },
  {
    id: "e4",
    name: "Kaspersky Endpoint Security",
    type: "ПО",
    status: "online",
    location: "Все станции",
    last_check: "2026-04-09T11:00:00",
    next_maintenance: "2026-04-09T18:00",
    assigned_to: "Кузнецов А.А.",
  },
  {
    id: "e5",
    name: "Стойка №3 (Серверная)",
    type: "Инфраструктура",
    status: "warning",
    location: "Серверная, каб. 001",
    last_check: "2026-04-09T11:20:00",
    next_maintenance: "2026-04-09T12:00",
    assigned_to: "",
  },
  {
    id: "e6",
    name: "1С:Предприятие 8.3",
    type: "ПО",
    status: "online",
    location: "Бухгалтерия",
    last_check: "2026-04-09T09:00:00",
    next_maintenance: "2026-05-15",
    assigned_to: "",
  },
  {
    id: "e7",
    name: "Dell PowerEdge R750",
    type: "Сервер",
    status: "online",
    location: "Серверная",
    last_check: "2026-04-09T11:00:00",
    next_maintenance: "2026-05-10",
    assigned_to: "Сидоров В.М.",
  },
  {
    id: "e8",
    name: "MikroTik CCR2004",
    type: "Маршрутизатор",
    status: "online",
    location: "Серверная",
    last_check: "2026-04-09T11:30:00",
    next_maintenance: "2026-06-01",
    assigned_to: "Сидоров В.М.",
  },
];

// --- Helper Components ---
function StatusBadge({
  status,
  colors,
}: {
  status: string;
  colors: Record<string, string>;
}) {
  const color = colors[status] || "#737373";
  return (
    <span
      className="px-2 py-0.5 rounded text-[10px] font-medium inline-block"
      style={{ color, background: `${color}22` }}
    >
      {status}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  return <StatusBadge status={priority} colors={PRIORITY_COLORS} />;
}

function StatusTicketBadge({ status }: { status: string }) {
  return <StatusBadge status={status} colors={STATUS_COLORS} />;
}

// --- Create Ticket Modal ---
function CreateTicketModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (t: Partial<ServiceTicket>) => void;
}) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "Общее",
    category: "Обслуживание",
    priority: "medium" as ServiceTicket["priority"],
    location: "",
    requested_by: "",
    equipment: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-neutral-950 border border-neutral-800 rounded-2xl w-full max-w-lg mx-4 p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Plus className="w-5 h-5" style={{ color: "#C2410C" }} />
            Новая заявка
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-neutral-800 text-neutral-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-neutral-400 mb-1">
              Заголовок *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-orange-800"
              placeholder="Кратко опишите проблему"
            />
          </div>
          <div>
            <label className="block text-xs text-neutral-400 mb-1">
              Описание
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-orange-800 resize-none"
              placeholder="Подробное описание проблемы..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-neutral-400 mb-1">Тип</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-orange-800"
              >
                {[
                  "Общее",
                  "Принтеры",
                  "Сеть",
                  "ПО",
                  "Серверы",
                  "Периферия",
                  "Инфраструктура",
                  "Безопасность",
                  "Электрика",
                ].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Приоритет
              </label>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({
                    ...form,
                    priority: e.target.value as ServiceTicket["priority"],
                  })
                }
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-orange-800"
              >
                <option value="low">Низкий</option>
                <option value="medium">Средний</option>
                <option value="high">Высокий</option>
                <option value="critical">Критический</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Место *
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-orange-800"
                placeholder="Каб. XXX"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Заявитель *
              </label>
              <input
                type="text"
                required
                value={form.requested_by}
                onChange={(e) =>
                  setForm({ ...form, requested_by: e.target.value })
                }
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-orange-800"
                placeholder="ФИО"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-neutral-400 mb-1">
              Оборудование
            </label>
            <input
              type="text"
              value={form.equipment}
              onChange={(e) => setForm({ ...form, equipment: e.target.value })}
              className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-orange-800"
              placeholder="Модель / название оборудования"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm hover:bg-neutral-800 transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90 transition-opacity"
              style={{
                background: "linear-gradient(135deg, #C2410C 0%, #EA580C 100%)",
              }}
            >
              Создать заявку
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- Ticket Detail Modal ---
function TicketDetailModal({
  ticket,
  onClose,
}: {
  ticket: ServiceTicket;
  onClose: () => void;
}) {
  const [status, setStatus] = useState(ticket.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-neutral-950 border border-neutral-800 rounded-2xl w-full max-w-2xl mx-4 p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-neutral-500">
              {ticket.ticket_number}
            </span>
            <h2 className="text-lg font-bold text-white">{ticket.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-neutral-800 text-neutral-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2 mb-6">
          <PriorityBadge priority={ticket.priority} />
          <StatusTicketBadge status={status} />
          <span className="text-xs text-neutral-500 ml-auto">
            {ticket.type} • {ticket.category}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-neutral-400 uppercase">
              Информация
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500">Заявитель</span>
                <span className="text-white">{ticket.requested_by}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Исполнитель</span>
                <span className="text-white">
                  {ticket.assigned_to || "Не назначен"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Место</span>
                <span className="text-white">{ticket.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Оборудование</span>
                <span className="text-white">{ticket.equipment || "—"}</span>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-neutral-400 uppercase">
              Даты
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500">Создана</span>
                <span className="text-white">
                  {new Date(ticket.created_at).toLocaleString("ru-RU")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Обновлена</span>
                <span className="text-white">
                  {new Date(ticket.updated_at).toLocaleString("ru-RU")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Срок</span>
                <span className="text-white">
                  {new Date(ticket.due_date).toLocaleString("ru-RU")}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-xs font-semibold text-neutral-400 uppercase mb-2">
            Описание
          </h3>
          <p className="text-sm text-neutral-300 bg-neutral-900/50 p-3 rounded-lg">
            {ticket.description}
          </p>
        </div>

        <div className="flex items-center gap-3 pt-4 border-t border-neutral-800/50">
          <label className="text-xs text-neutral-400">Статус:</label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(
                e.target.value as
                  | "waiting"
                  | "open"
                  | "assigned"
                  | "in_progress"
                  | "completed"
                  | "cancelled",
              )
            }
            className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-orange-800"
          >
            <option value="open">Открыта</option>
            <option value="assigned">Назначена</option>
            <option value="in_progress">В работе</option>
            <option value="waiting">Ожидание</option>
            <option value="completed">Завершена</option>
            <option value="cancelled">Отменена</option>
          </select>
          <div className="flex-1" />
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #C2410C 0%, #EA580C 100%)",
            }}
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Main Component ---
export function ServiceDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "tickets" | "workers" | "equipment" | "analytics"
  >("dashboard");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<ServiceTicket | null>(
    null,
  );
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");

  // Data
  const [tickets, setTickets] = useState<ServiceTicket[]>(MOCK_TICKETS);
  const [workers, setWorkers] = useState<ServiceWorker[]>(MOCK_WORKERS);
  const [equipment, setEquipment] = useState<Equipment[]>(MOCK_EQUIPMENT);

  const stats: ServiceStats = {
    total_tickets: tickets.length,
    open_tickets: tickets.filter((t) => t.status === "open").length,
    in_progress: tickets.filter((t) =>
      ["assigned", "in_progress"].includes(t.status),
    ).length,
    completed_today: tickets.filter((t) => t.status === "completed").length,
    overdue: tickets.filter(
      (t) => new Date(t.due_date) < new Date() && t.status !== "completed",
    ).length,
    avg_completion_time: "2ч 15м",
    workers_available: workers.filter((w) => w.status === "available").length,
    workers_total: workers.length,
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleCreateTicket = (data: Partial<ServiceTicket>) => {
    const newTicket: ServiceTicket = {
      id: String(tickets.length + 1),
      ticket_number: `SRV-${String(tickets.length + 1).padStart(3, "0")}`,
      title: data.title || "",
      description: data.description || "",
      type: data.type || "Общее",
      category: data.category || "Обслуживание",
      priority: data.priority || "medium",
      status: "open",
      location: data.location || "",
      requested_by: data.requested_by || "",
      assigned_to: "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      due_date: new Date(Date.now() + 86400000).toISOString(),
      equipment: data.equipment || "",
    };
    setTickets([newTicket, ...tickets]);
    setShowCreateModal(false);
  };

  const tabs = [
    { id: "dashboard" as const, label: "Обзор", icon: Hammer },
    { id: "tickets" as const, label: "Заявки", icon: ClipboardList },
    { id: "workers" as const, label: "Сотрудники", icon: User },
    { id: "equipment" as const, label: "Оборудование", icon: Settings },
    { id: "analytics" as const, label: "Аналитика", icon: BarChart3 },
  ];

  const getEquipmentIcon = (type: string) => {
    switch (type) {
      case "Сервер":
        return Server;
      case "Wi-Fi точка":
        return Wifi;
      case "Принтер":
        return Printer;
      case "ПО":
        return HardDrive;
      case "Маршрутизатор":
        return Cable;
      default:
        return Settings;
    }
  };

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400">
        <Loader2 className="w-6 h-6 animate-spin mr-3" />
        Загрузка сервисной службы...
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-black text-white">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <WaterFlowBackground />
      <ParticleBackground />

      {/* Left Sidebar */}
      <LeftSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content */}
      <div
        className="relative transition-all duration-300"
        style={{ zIndex: 10, marginLeft: sidebarCollapsed ? "70px" : "260px" }}
      >
        {/* Header */}
        <header className="sticky top-0 h-16 bg-neutral-950/70 backdrop-blur-2xl border-b border-neutral-800/50 flex items-center justify-between px-6 z-40">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/dashboard/admin")}
              className="p-2 rounded-lg hover:bg-neutral-800/50 transition-colors"
              title="На главную"
            >
              <Home className="w-5 h-5 text-neutral-400" />
            </button>
            <Hammer className="w-6 h-6" style={{ color: "#C2410C" }} />
            <h1 className="text-xl font-bold text-white">Сервисная служба</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-xs text-neutral-400">
              <ClipboardList className="w-3 h-3" />
              <span className="text-orange-400">
                {stats.open_tickets} открытых
              </span>
              <span className="text-neutral-700 mx-1">|</span>
              <User className="w-3 h-3" />
              <span className="text-green-400">
                {stats.workers_available} свободны
              </span>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-white text-xs font-medium hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #C2410C 0%, #EA580C 100%)",
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              Заявка
            </button>
            <button
              onClick={() => navigate("/profile")}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:ring-2 hover:ring-white/30 transition-all cursor-pointer"
              style={{
                background: "linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%)",
              }}
            >
              <User className="w-4 h-4 text-white" />
            </button>
            <button
              onClick={handleLogout}
              className="btn-secondary flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="p-4 relative z-10">
          {/* Tabs */}
          <div className="flex items-center gap-1 mb-4 border-b border-neutral-800/50">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === id
                    ? "border-orange-600 text-white"
                    : "border-transparent text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
            <div className="flex-1" />
            <button
              onClick={() => {}}
              className="p-2 rounded-lg hover:bg-neutral-800/50 text-neutral-400 hover:text-white"
              title="Обновить"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Search bar for non-dashboard tabs */}
          {activeTab !== "dashboard" && activeTab !== "analytics" && (
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Поиск..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-orange-900/50 text-sm"
              />
            </div>
          )}

          {/* ===== DASHBOARD TAB ===== */}
          {activeTab === "dashboard" && (
            <div className="space-y-4">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  {
                    label: "Всего заявок",
                    value: stats.total_tickets,
                    icon: ClipboardList,
                    color: "#C2410C",
                  },
                  {
                    label: "Открытых",
                    value: stats.open_tickets,
                    icon: AlertCircle,
                    color: "#EF4444",
                  },
                  {
                    label: "В работе",
                    value: stats.in_progress,
                    icon: Clock,
                    color: "#3B82F6",
                  },
                  {
                    label: "Завершено сегодня",
                    value: stats.completed_today,
                    icon: CheckCircle,
                    color: "#22C55E",
                  },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div
                    key={label}
                    className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon className="w-5 h-5" style={{ color }} />
                      <span className="text-xs text-neutral-500">{label}</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{value}</div>
                  </div>
                ))}
              </div>

              {/* Additional stats */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="flex items-center justify-between mb-2">
                    <AlertTriangle
                      className="w-5 h-5"
                      style={{ color: "#F59E0B" }}
                    />
                    <span className="text-xs text-neutral-500">Просрочено</span>
                  </div>
                  <div
                    className="text-2xl font-bold"
                    style={{ color: stats.overdue > 0 ? "#EF4444" : "#22C55E" }}
                  >
                    {stats.overdue}
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="flex items-center justify-between mb-2">
                    <TrendingUp
                      className="w-5 h-5"
                      style={{ color: "#8B5CF6" }}
                    />
                    <span className="text-xs text-neutral-500">
                      Ср. время выполнения
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {stats.avg_completion_time}
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up col-span-2 md:col-span-1">
                  <div className="flex items-center justify-between mb-2">
                    <User className="w-5 h-5" style={{ color: "#22C55E" }} />
                    <span className="text-xs text-neutral-500">
                      Сотрудники на смене
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {stats.workers_available}/{stats.workers_total}
                  </div>
                </div>
              </div>

              {/* Active tickets + Available workers */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Active Tickets */}
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <ClipboardList
                      className="w-4 h-4"
                      style={{ color: "#3B82F6" }}
                    />
                    Активные заявки
                  </h3>
                  <div className="space-y-2">
                    {tickets
                      .filter(
                        (t) => !["completed", "cancelled"].includes(t.status),
                      )
                      .slice(0, 5)
                      .map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-900/30 cursor-pointer transition-colors"
                          onClick={() => setSelectedTicket(t)}
                        >
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ background: PRIORITY_COLORS[t.priority] }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-white truncate">
                              {t.title}
                            </div>
                            <div className="text-[10px] text-neutral-500">
                              {t.location} • {t.assigned_to || "Не назначен"}
                            </div>
                          </div>
                          <PriorityBadge priority={t.priority} />
                          <StatusTicketBadge status={t.status} />
                        </div>
                      ))}
                  </div>
                </div>

                {/* Available Workers */}
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <User className="w-4 h-4" style={{ color: "#22C55E" }} />
                    Сотрудники на смене
                  </h3>
                  <div className="space-y-2">
                    {workers.map((w) => (
                      <div
                        key={w.id}
                        className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-900/30"
                      >
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                          style={{
                            background: `${WORKER_STATUS_COLORS[w.status]}22`,
                            color: WORKER_STATUS_COLORS[w.status],
                          }}
                        >
                          {w.full_name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white truncate">
                            {w.full_name}
                          </div>
                          <div className="text-[10px] text-neutral-500">
                            {w.specialization}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-medium"
                            style={{
                              color: WORKER_STATUS_COLORS[w.status],
                              background: `${WORKER_STATUS_COLORS[w.status]}22`,
                            }}
                          >
                            {WORKER_STATUS_LABELS[w.status]}
                          </span>
                          <Star className="w-3 h-3 text-yellow-400" />
                          <span className="text-xs text-white">{w.rating}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Equipment Status */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Settings className="w-4 h-4" style={{ color: "#C2410C" }} />
                  Статус оборудования
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {equipment.slice(0, 8).map((eq) => {
                    const EqIcon = getEquipmentIcon(eq.type);
                    return (
                      <div
                        key={eq.id}
                        className="flex items-center gap-3 p-3 rounded-lg bg-neutral-900/30"
                      >
                        <EqIcon
                          className="w-5 h-5 flex-shrink-0"
                          style={{ color: EQUIPMENT_STATUS_COLORS[eq.status] }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white truncate">
                            {eq.name}
                          </div>
                          <div className="text-[10px] text-neutral-500">
                            {eq.location}
                          </div>
                        </div>
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{
                            background: EQUIPMENT_STATUS_COLORS[eq.status],
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ===== TICKETS TAB ===== */}
          {activeTab === "tickets" && (
            <div>
              {/* Filters */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-neutral-500" />
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-xs focus:outline-none focus:border-orange-800"
                  >
                    <option value="all">Все статусы</option>
                    <option value="open">Открытые</option>
                    <option value="assigned">Назначенные</option>
                    <option value="in_progress">В работе</option>
                    <option value="waiting">Ожидание</option>
                    <option value="completed">Завершённые</option>
                    <option value="cancelled">Отменённые</option>
                  </select>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-xs focus:outline-none focus:border-orange-800"
                  >
                    <option value="all">Все приоритеты</option>
                    <option value="critical">Критический</option>
                    <option value="high">Высокий</option>
                    <option value="medium">Средний</option>
                    <option value="low">Низкий</option>
                  </select>
                </div>
                <div className="flex-1" />
                <span className="text-xs text-neutral-500">
                  {
                    tickets.filter(
                      (t) =>
                        (filterStatus === "all" || t.status === filterStatus) &&
                        (filterPriority === "all" ||
                          t.priority === filterPriority) &&
                        (!search ||
                          t.title
                            .toLowerCase()
                            .includes(search.toLowerCase()) ||
                          t.ticket_number
                            .toLowerCase()
                            .includes(search.toLowerCase())),
                    ).length
                  }{" "}
                  заявок
                </span>
              </div>

              {/* Tickets Table */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-800/50">
                      {[
                        "№",
                        "Заголовок",
                        "Тип",
                        "Приоритет",
                        "Заявитель",
                        "Исполнитель",
                        "Место",
                        "Срок",
                        "Статус",
                        "",
                      ].map((h) => (
                        <th
                          key={h}
                          className="px-3 py-2.5 text-left text-[10px] font-semibold text-neutral-500 uppercase"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/20">
                    {tickets
                      .filter(
                        (t) =>
                          (filterStatus === "all" ||
                            t.status === filterStatus) &&
                          (filterPriority === "all" ||
                            t.priority === filterPriority) &&
                          (!search ||
                            t.title
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            t.ticket_number
                              .toLowerCase()
                              .includes(search.toLowerCase())),
                      )
                      .map((t) => (
                        <tr
                          key={t.id}
                          className="hover:bg-neutral-900/30 transition-colors"
                        >
                          <td
                            className="px-3 py-2.5 font-mono text-xs"
                            style={{ color: "#C2410C" }}
                          >
                            {t.ticket_number}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-white max-w-[180px] truncate font-medium">
                            {t.title}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {t.type}
                          </td>
                          <td className="px-3 py-2.5">
                            <PriorityBadge priority={t.priority} />
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {t.requested_by}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-300">
                            {t.assigned_to || "—"}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {t.location}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {new Date(t.due_date).toLocaleDateString("ru-RU")}
                          </td>
                          <td className="px-3 py-2.5">
                            <StatusTicketBadge status={t.status} />
                          </td>
                          <td className="px-3 py-2.5">
                            <button
                              onClick={() => setSelectedTicket(t)}
                              className="text-neutral-500 hover:text-white transition-colors"
                              title="Просмотр"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== WORKERS TAB ===== */}
          {activeTab === "workers" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {workers
                .filter(
                  (w) =>
                    !search ||
                    w.full_name.toLowerCase().includes(search.toLowerCase()) ||
                    w.specialization
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                )
                .map((w) => (
                  <div
                    key={w.id}
                    className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold"
                        style={{
                          background: `${WORKER_STATUS_COLORS[w.status]}22`,
                          color: WORKER_STATUS_COLORS[w.status],
                        }}
                      >
                        {w.full_name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-white">
                          {w.full_name}
                        </div>
                        <div className="text-xs text-neutral-400">
                          {w.position}
                        </div>
                      </div>
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-medium"
                        style={{
                          color: WORKER_STATUS_COLORS[w.status],
                          background: `${WORKER_STATUS_COLORS[w.status]}22`,
                        }}
                      >
                        {WORKER_STATUS_LABELS[w.status]}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs text-neutral-400 mb-3">
                      <div className="flex items-center gap-2">
                        <Wrench
                          className="w-3 h-3"
                          style={{ color: "#C2410C" }}
                        />
                        {w.specialization}
                      </div>
                      {w.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3 h-3" />
                          {w.phone}
                        </div>
                      )}
                      {w.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3 h-3" />
                          {w.email}
                        </div>
                      )}
                      {w.zone && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3 h-3" />
                          {w.zone}
                        </div>
                      )}
                    </div>
                    <div className="pt-3 border-t border-neutral-800/30 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-400" />
                        <span className="text-white font-medium">
                          {w.rating}
                        </span>
                      </div>
                      <span className="text-neutral-500">
                        {w.tasks_completed}/{w.tasks_total} выполнено
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* ===== EQUIPMENT TAB ===== */}
          {activeTab === "equipment" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-800/50">
                    {[
                      "Оборудование",
                      "Тип",
                      "Статус",
                      "Место",
                      "Последняя проверка",
                      "ТО запланировано",
                      "Ответственный",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-3 py-2.5 text-left text-[10px] font-semibold text-neutral-500 uppercase"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/20">
                  {equipment
                    .filter(
                      (eq) =>
                        !search ||
                        eq.name.toLowerCase().includes(search.toLowerCase()) ||
                        eq.location
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                    )
                    .map((eq) => {
                      const EqIcon = getEquipmentIcon(eq.type);
                      return (
                        <tr
                          key={eq.id}
                          className="hover:bg-neutral-900/30 transition-colors"
                        >
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-2">
                              <EqIcon
                                className="w-4 h-4"
                                style={{
                                  color: EQUIPMENT_STATUS_COLORS[eq.status],
                                }}
                              />
                              <span className="text-xs text-white font-medium">
                                {eq.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {eq.type}
                          </td>
                          <td className="px-3 py-2.5">
                            <span
                              className="px-2 py-0.5 rounded text-[10px] font-medium"
                              style={{
                                color: EQUIPMENT_STATUS_COLORS[eq.status],
                                background: `${EQUIPMENT_STATUS_COLORS[eq.status]}22`,
                              }}
                            >
                              {eq.status}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {eq.location}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {new Date(eq.last_check).toLocaleString("ru-RU")}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {new Date(eq.next_maintenance).toLocaleDateString(
                              "ru-RU",
                            )}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-300">
                            {eq.assigned_to || "—"}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}

          {/* ===== ANALYTICS TAB ===== */}
          {activeTab === "analytics" && (
            <div className="space-y-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="text-xs text-neutral-500 mb-1">
                    Выполнено за неделю
                  </div>
                  <div className="text-3xl font-bold text-green-400">23</div>
                  <div className="text-[10px] text-green-500 mt-1">
                    +15% к прошлой
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="text-xs text-neutral-500 mb-1">
                    Среднее время
                  </div>
                  <div className="text-3xl font-bold text-blue-400">2ч 15м</div>
                  <div className="text-[10px] text-green-500 mt-1">
                    -30 мин к прошлой
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="text-xs text-neutral-500 mb-1">
                    Средний рейтинг
                  </div>
                  <div className="text-3xl font-bold text-yellow-400">4.4</div>
                  <div className="text-[10px] text-green-500 mt-1">
                    +0.2 к прошлой
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="text-xs text-neutral-500 mb-1">
                    Аптайм оборудования
                  </div>
                  <div
                    className="text-3xl font-bold"
                    style={{ color: "#C2410C" }}
                  >
                    94%
                  </div>
                  <div className="text-[10px] text-red-400 mt-1">
                    -2% к прошлой
                  </div>
                </div>
              </div>

              {/* Priority Distribution */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Распределение по приоритетам
                  </h3>
                  <div className="space-y-3">
                    {(["critical", "high", "medium", "low"] as const).map(
                      (p) => {
                        const count = tickets.filter(
                          (t) => t.priority === p,
                        ).length;
                        const pct = Math.round((count / tickets.length) * 100);
                        return (
                          <div key={p}>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span
                                className="text-neutral-400"
                                style={{ color: PRIORITY_COLORS[p] }}
                              >
                                {p}
                              </span>
                              <span className="text-white">
                                {count} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 bg-neutral-900 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${pct}%`,
                                  background: PRIORITY_COLORS[p],
                                }}
                              />
                            </div>
                          </div>
                        );
                      },
                    )}
                  </div>
                </div>

                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Распределение по статусам
                  </h3>
                  <div className="space-y-3">
                    {(
                      [
                        "open",
                        "assigned",
                        "in_progress",
                        "waiting",
                        "completed",
                      ] as const
                    ).map((s) => {
                      const count = tickets.filter(
                        (t) => t.status === s,
                      ).length;
                      const pct = Math.round((count / tickets.length) * 100);
                      return (
                        <div key={s}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span
                              className="text-neutral-400"
                              style={{ color: STATUS_COLORS[s] }}
                            >
                              {s}
                            </span>
                            <span className="text-white">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 bg-neutral-900 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${pct}%`,
                                background: STATUS_COLORS[s],
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Top performers */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <TrendingUp
                    className="w-4 h-4"
                    style={{ color: "#22C55E" }}
                  />
                  Лучшие сотрудники
                </h3>
                <div className="space-y-2">
                  {workers
                    .sort((a, b) => b.rating - a.rating)
                    .slice(0, 5)
                    .map((w, idx) => (
                      <div
                        key={w.id}
                        className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-900/30"
                      >
                        <span
                          className="text-lg font-bold w-8 text-center"
                          style={{
                            color:
                              idx === 0
                                ? "#EAB308"
                                : idx === 1
                                  ? "#94A3B8"
                                  : idx === 2
                                    ? "#CD7F32"
                                    : "#737373",
                          }}
                        >
                          #{idx + 1}
                        </span>
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                          style={{
                            background: `${WORKER_STATUS_COLORS[w.status]}22`,
                            color: WORKER_STATUS_COLORS[w.status],
                          }}
                        >
                          {w.full_name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white truncate">
                            {w.full_name}
                          </div>
                          <div className="text-[10px] text-neutral-500">
                            {w.specialization}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-neutral-400">
                            {w.tasks_completed} выполнено
                          </span>
                          <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-yellow-400" />
                            <span className="text-sm text-white font-medium">
                              {w.rating}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateTicketModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateTicket}
        />
      )}
      {selectedTicket && (
        <TicketDetailModal
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
}
