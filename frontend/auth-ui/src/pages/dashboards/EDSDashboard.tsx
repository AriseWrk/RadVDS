import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Monitor,
  Home,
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
  AlertTriangle,
  Settings,
  BarChart3,
  TrendingUp,
  X,
  Loader2,
  Radio,
  Siren,
  Building2,
  Truck,
  Wrench,
  Shield,
  FileText,
  Calendar,
  Bell,
  Zap,
  Users,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { WaterFlowBackground } from "../../components/WaterFlowBackground";
import { LeftSidebar } from "../../components/LeftSidebar";

// --- Types ---
interface Incident {
  id: string;
  incident_number: string;
  title: string;
  description: string;
  category: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "new" | "dispatched" | "in_progress" | "resolved" | "closed";
  source: string;
  location: string;
  reporter: string;
  assigned_to: string;
  created_at: string;
  updated_at: string;
  due_date: string;
  department: string;
}

interface Dispatcher {
  id: string;
  full_name: string;
  position: string;
  shift: string;
  status: "on_duty" | "break" | "off_duty";
  phone: string;
  radio_channel: string;
  incidents_handled: number;
  rating: number;
}

interface Department {
  id: string;
  name: string;
  icon: string;
  active_incidents: number;
  total_incidents: number;
  avg_response: string;
  staff_on_duty: number;
  staff_total: number;
  status: "normal" | "warning" | "critical";
}

interface CommChannel {
  id: string;
  name: string;
  type: "radio" | "phone" | "email" | "chat";
  status: "active" | "idle" | "offline";
  last_activity: string;
  assigned_to: string;
}

// --- Constants ---
const STATUS_COLORS: Record<string, string> = {
  new: "#EF4444",
  dispatched: "#F97316",
  in_progress: "#3B82F6",
  resolved: "#22C55E",
  closed: "#737373",
};

const PRIORITY_COLORS: Record<string, string> = {
  critical: "#EF4444",
  high: "#F97316",
  medium: "#F59E0B",
  low: "#22C55E",
};

const DEPT_STATUS_COLORS: Record<string, string> = {
  normal: "#22C55E",
  warning: "#F59E0B",
  critical: "#EF4444",
};

const DISPATCHER_STATUS_COLORS: Record<string, string> = {
  on_duty: "#22C55E",
  break: "#F59E0B",
  off_duty: "#737373",
};

const DISPATCHER_STATUS_LABELS: Record<string, string> = {
  on_duty: "На смене",
  break: "Перерыв",
  off_duty: "Не на смене",
};

const COMM_STATUS_COLORS: Record<string, string> = {
  active: "#22C55E",
  idle: "#F59E0B",
  offline: "#EF4444",
};

// --- Mock Data ---
const MOCK_INCIDENTS: Incident[] = [
  {
    id: "1",
    incident_number: "EDS-001",
    title: "Прорыв трубы в подвале",
    description:
      "Обильная протечка воды из трубы ХВС в подвальном помещении корпуса А",
    category: "Коммунальная авария",
    priority: "critical",
    status: "in_progress",
    source: "Диспетчер 1-й линии",
    location: "Корпус А, подвал",
    reporter: "Иванов И.И.",
    assigned_to: "Аварийная бригада №1",
    created_at: "2026-04-09T07:30:00",
    updated_at: "2026-04-09T10:45:00",
    due_date: "2026-04-09T14:00:00",
    department: "Сантехники",
  },
  {
    id: "2",
    incident_number: "EDS-002",
    title: "Отключение лифта №3",
    description: "Лифт остановился между 5 и 6 этажами, пассажиры эвакуированы",
    category: "Лифтовое хозяйство",
    priority: "high",
    status: "resolved",
    source: "Домофон",
    location: "Корпус Б, подъезд 2",
    reporter: "Сидорова М.П.",
    assigned_to: "Лифтовик Петров",
    created_at: "2026-04-09T08:15:00",
    updated_at: "2026-04-09T09:30:00",
    due_date: "2026-04-09T12:00:00",
    department: "Лифтовики",
  },
  {
    id: "3",
    incident_number: "EDS-003",
    title: "Запахи газа в кв. 45",
    description: "Жильцы сообщили о запахе газа в подъезде, требуется проверка",
    category: "Газоснабжение",
    priority: "critical",
    status: "dispatched",
    source: "112 (переадресация)",
    location: "Корпус В, кв. 45",
    reporter: "Кузнецов А.С.",
    assigned_to: "Газовая служба",
    created_at: "2026-04-09T09:00:00",
    updated_at: "2026-04-09T09:15:00",
    due_date: "2026-04-09T10:00:00",
    department: "Газовая служба",
  },
  {
    id: "4",
    incident_number: "EDS-004",
    title: "Перегорели лампы на парковке",
    description: "Не работает освещение на подземной парковке, секция 2",
    category: "Электроснабжение",
    priority: "low",
    status: "new",
    source: "Заявка жильца",
    location: "Парковка, секция 2",
    reporter: "Морозов Д.К.",
    assigned_to: "",
    created_at: "2026-04-09T10:00:00",
    updated_at: "2026-04-09T10:00:00",
    due_date: "2026-04-11T18:00:00",
    department: "Электрики",
  },
  {
    id: "5",
    incident_number: "EDS-005",
    title: "Сработала пожарная сигнализация",
    description:
      "Датчик дыма на 8 этаже, требуется проверка — возможна ложная тревога",
    category: "Пожарная безопасность",
    priority: "critical",
    status: "in_progress",
    source: "Автоматика (АПС)",
    location: "Корпус А, 8 этаж",
    reporter: "Система АПС",
    assigned_to: "Охрана + Пожарная бригада",
    created_at: "2026-04-09T10:30:00",
    updated_at: "2026-04-09T10:45:00",
    due_date: "2026-04-09T11:00:00",
    department: "Охрана",
  },
  {
    id: "6",
    incident_number: "EDS-006",
    title: "Затопление квартиры сверху",
    description:
      "Квартира 72 затоплена, источник — квартира 82 (забыли закрыть кран)",
    category: "Коммунальная авария",
    priority: "medium",
    status: "dispatched",
    source: "УК (заявка)",
    location: "Корпус Б, кв. 72/82",
    reporter: "Волкова Е.Н.",
    assigned_to: "Сантехник Смирнов",
    created_at: "2026-04-09T11:00:00",
    updated_at: "2026-04-09T11:15:00",
    due_date: "2026-04-09T15:00:00",
    department: "Сантехники",
  },
  {
    id: "7",
    incident_number: "EDS-007",
    title: "Не работает домофон",
    description: "Домофон в подъезде 3 корпуса Г не принимает ключи",
    category: "Слаботочные системы",
    priority: "medium",
    status: "in_progress",
    source: "Заявка жильца",
    location: "Корпус Г, подъезд 3",
    reporter: "Лебедев П.А.",
    assigned_to: "Слаботочник Козлов",
    created_at: "2026-04-09T08:45:00",
    updated_at: "2026-04-09T10:00:00",
    due_date: "2026-04-10T18:00:00",
    department: "Слаботочники",
  },
  {
    id: "8",
    incident_number: "EDS-008",
    title: "Повреждена отмостка",
    description:
      "Разрушение отмостки у корпуса Д, возможен доступ воды в фундамент",
    category: "Строительные конструкции",
    priority: "low",
    status: "new",
    source: "Обход управляющего",
    location: "Корпус Д, сев. сторона",
    reporter: "Управляющий Новиков",
    assigned_to: "",
    created_at: "2026-04-09T09:30:00",
    updated_at: "2026-04-09T09:30:00",
    due_date: "2026-04-15T18:00:00",
    department: "Строители",
  },
  {
    id: "9",
    incident_number: "EDS-009",
    title: "Шумные работы без разрешения",
    description:
      "Квартира 15 ведет ремонтные работы в нерабочее время (после 20:00)",
    category: "Нарушение правил",
    priority: "medium",
    status: "closed",
    source: "Жалоба жильца",
    location: "Корпус А, кв. 15",
    reporter: "Аноним",
    assigned_to: "Участый + Охрана",
    created_at: "2026-04-08T20:30:00",
    updated_at: "2026-04-08T21:15:00",
    due_date: "2026-04-08T22:00:00",
    department: "Охрана",
  },
  {
    id: "10",
    incident_number: "EDS-010",
    title: "Неисправность ИТП",
    description:
      "Повышенная температура обратки в ИТП корпуса В, требуется настройка",
    category: "Теплоснабжение",
    priority: "high",
    status: "in_progress",
    source: "Диспетчер 2-й линии",
    location: "ИТП корпуса В",
    reporter: "Теплотехник Орлов",
    assigned_to: "Теплотехник Орлов + Насосная бригада",
    created_at: "2026-04-09T07:00:00",
    updated_at: "2026-04-09T11:00:00",
    due_date: "2026-04-09T16:00:00",
    department: "Теплотехники",
  },
];

const MOCK_DISPATCHERS: Dispatcher[] = [
  {
    id: "1",
    full_name: "Козлова Е.В.",
    position: "Старший диспетчер",
    shift: "08:00-20:00",
    status: "on_duty",
    phone: "+7 (999) 100-20-30",
    radio_channel: "Канал 1 (ЕДС)",
    incidents_handled: 342,
    rating: 4.9,
  },
  {
    id: "2",
    full_name: "Петров С.И.",
    position: "Диспетчер 1-й линии",
    shift: "08:00-20:00",
    status: "on_duty",
    phone: "+7 (999) 200-30-40",
    radio_channel: "Канал 2 (Приём)",
    incidents_handled: 215,
    rating: 4.6,
  },
  {
    id: "3",
    full_name: "Иванова А.П.",
    position: "Диспетчер 2-й линии",
    shift: "08:00-20:00",
    status: "break",
    phone: "+7 (999) 300-40-50",
    radio_channel: "Канал 3 (Координация)",
    incidents_handled: 189,
    rating: 4.7,
  },
  {
    id: "4",
    full_name: "Смирнов О.Н.",
    position: "Диспетчер ночной смены",
    shift: "20:00-08:00",
    status: "off_duty",
    phone: "+7 (999) 400-50-60",
    radio_channel: "Канал 1 (ЕДС)",
    incidents_handled: 156,
    rating: 4.4,
  },
];

const MOCK_DEPARTMENTS: Department[] = [
  {
    id: "d1",
    name: "Сантехники",
    icon: "Wrench",
    active_incidents: 3,
    total_incidents: 45,
    avg_response: "12 мин",
    staff_on_duty: 4,
    staff_total: 6,
    status: "normal",
  },
  {
    id: "d2",
    name: "Электрики",
    icon: "Zap",
    active_incidents: 1,
    total_incidents: 32,
    avg_response: "15 мин",
    staff_on_duty: 3,
    staff_total: 5,
    status: "normal",
  },
  {
    id: "d3",
    name: "Лифтовики",
    icon: "Building2",
    active_incidents: 0,
    total_incidents: 18,
    avg_response: "20 мин",
    staff_on_duty: 2,
    staff_total: 3,
    status: "normal",
  },
  {
    id: "d4",
    name: "Газовая служба",
    icon: "AlertTriangle",
    active_incidents: 1,
    total_incidents: 8,
    avg_response: "8 мин",
    staff_on_duty: 2,
    staff_total: 4,
    status: "warning",
  },
  {
    id: "d5",
    name: "Охрана",
    icon: "Shield",
    active_incidents: 2,
    total_incidents: 67,
    avg_response: "3 мин",
    staff_on_duty: 8,
    staff_total: 12,
    status: "normal",
  },
  {
    id: "d6",
    name: "Слаботочники",
    icon: "Radio",
    active_incidents: 1,
    total_incidents: 23,
    avg_response: "25 мин",
    staff_on_duty: 1,
    staff_total: 3,
    status: "normal",
  },
  {
    id: "d7",
    name: "Теплотехники",
    icon: "Zap",
    active_incidents: 1,
    total_incidents: 15,
    avg_response: "18 мин",
    staff_on_duty: 2,
    staff_total: 3,
    status: "warning",
  },
  {
    id: "d8",
    name: "Строители",
    icon: "Building2",
    active_incidents: 0,
    total_incidents: 12,
    avg_response: "45 мин",
    staff_on_duty: 0,
    staff_total: 4,
    status: "normal",
  },
];

const MOCK_COMM_CHANNELS: CommChannel[] = [
  {
    id: "c1",
    name: "Канал 1 (ЕДС — основной)",
    type: "radio",
    status: "active",
    last_activity: "2026-04-09T11:30:00",
    assigned_to: "Козлова Е.В.",
  },
  {
    id: "c2",
    name: "Канал 2 (Приём заявок)",
    type: "radio",
    status: "active",
    last_activity: "2026-04-09T11:28:00",
    assigned_to: "Петров С.И.",
  },
  {
    id: "c3",
    name: "Канал 3 (Координация)",
    type: "radio",
    status: "active",
    last_activity: "2026-04-09T11:25:00",
    assigned_to: "Иванова А.П.",
  },
  {
    id: "c4",
    name: "Горячая линия",
    type: "phone",
    status: "active",
    last_activity: "2026-04-09T11:29:00",
    assigned_to: "Петров С.И.",
  },
  {
    id: "c5",
    name: "Email заявки",
    type: "email",
    status: "idle",
    last_activity: "2026-04-09T10:45:00",
    assigned_to: "Иванова А.П.",
  },
  {
    id: "c6",
    name: "Чат служб",
    type: "chat",
    status: "active",
    last_activity: "2026-04-09T11:30:00",
    assigned_to: "Все диспетчеры",
  },
  {
    id: "c7",
    name: "Канал 4 (Охрана)",
    type: "radio",
    status: "active",
    last_activity: "2026-04-09T11:27:00",
    assigned_to: "Охрана (пост 1)",
  },
  {
    id: "c8",
    name: "Канал 5 (Аварийный)",
    type: "radio",
    status: "idle",
    last_activity: "2026-04-09T08:00:00",
    assigned_to: "Резерв",
  },
];

// --- Helper Components ---
function PriorityBadge({ priority }: { priority: string }) {
  const color = PRIORITY_COLORS[priority] || "#737373";
  return (
    <span
      className="px-2 py-0.5 rounded text-[10px] font-medium inline-block"
      style={{ color, background: `${color}22` }}
    >
      {priority === "critical"
        ? "крит."
        : priority === "high"
          ? "высок."
          : priority === "medium"
            ? "сред."
            : "низ."}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] || "#737373";
  const label: Record<string, string> = {
    new: "новая",
    dispatched: "направлена",
    in_progress: "в работе",
    resolved: "решена",
    closed: "закрыта",
  };
  return (
    <span
      className="px-2 py-0.5 rounded text-[10px] font-medium inline-block"
      style={{ color, background: `${color}22` }}
    >
      {label[status] || status}
    </span>
  );
}

// --- Create Incident Modal ---
function CreateIncidentModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (data: any) => void;
}) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Коммунальная авария",
    priority: "medium" as Incident["priority"],
    location: "",
    reporter: "",
    source: "Заявка жильца",
    department: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-neutral-950 border border-neutral-800 rounded-2xl w-full max-w-lg mx-4 p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Siren className="w-5 h-5" style={{ color: "#0284C7" }} />
            Регистрация инцидента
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
              className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-sky-800"
              placeholder="Краткое описание инцидента"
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
              className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-sky-800 resize-none"
              placeholder="Подробности..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Категория
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-sky-800"
              >
                {[
                  "Коммунальная авария",
                  "Электроснабжение",
                  "Теплоснабжение",
                  "Газоснабжение",
                  "Лифтовое хозяйство",
                  "Пожарная безопасность",
                  "Слаботочные системы",
                  "Строительные конструкции",
                  "Нарушение правил",
                  "Другое",
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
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
                    priority: e.target.value as Incident["priority"],
                  })
                }
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-sky-800"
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
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-sky-800"
                placeholder="Корпус, этаж, квартира"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Заявитель *
              </label>
              <input
                type="text"
                required
                value={form.reporter}
                onChange={(e) => setForm({ ...form, reporter: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-sky-800"
                placeholder="ФИО / система"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Источник
              </label>
              <select
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-sky-800"
              >
                {[
                  "Заявка жильца",
                  "Диспетчер 1-й линии",
                  "Диспетчер 2-й линии",
                  "Автоматика (АПС)",
                  "112 (переадресация)",
                  "Обход управляющего",
                  "Жалоба жильца",
                  "УК (заявка)",
                ].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Служба назначения
              </label>
              <select
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-sky-800"
              >
                <option value="">— Не назначена —</option>
                {[
                  "Сантехники",
                  "Электрики",
                  "Лифтовики",
                  "Газовая служба",
                  "Охрана",
                  "Слаботочники",
                  "Теплотехники",
                  "Строители",
                ].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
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
              className="flex-1 px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #0284C7 0%, #0EA5E9 100%)",
              }}
            >
              Зарегистрировать
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- Incident Detail Modal ---
function IncidentDetailModal({
  incident,
  onClose,
}: {
  incident: Incident;
  onClose: () => void;
}) {
  const [status, setStatus] = useState(incident.status);
  const statusLabel: Record<string, string> = {
    new: "Новая",
    dispatched: "Направлена",
    in_progress: "В работе",
    resolved: "Решена",
    closed: "Закрыта",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-neutral-950 border border-neutral-800 rounded-2xl w-full max-w-2xl mx-4 p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs" style={{ color: "#0284C7" }}>
              {incident.incident_number}
            </span>
            <h2 className="text-lg font-bold text-white">{incident.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-neutral-800 text-neutral-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center gap-2 mb-6">
          <PriorityBadge priority={incident.priority} />
          <StatusBadge status={status} />
          <span className="text-xs text-neutral-500 ml-auto">
            {incident.category}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-neutral-400 uppercase">
              Информация
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500">Источник</span>
                <span className="text-white">{incident.source}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Заявитель</span>
                <span className="text-white">{incident.reporter}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Назначена</span>
                <span className="text-white">
                  {incident.assigned_to || "Не назначена"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Служба</span>
                <span className="text-white">{incident.department || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Место</span>
                <span className="text-white">{incident.location}</span>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-neutral-400 uppercase">
              Временные метки
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-500">Создан</span>
                <span className="text-white">
                  {new Date(incident.created_at).toLocaleString("ru-RU")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Обновлён</span>
                <span className="text-white">
                  {new Date(incident.updated_at).toLocaleString("ru-RU")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Срок</span>
                <span className="text-white">
                  {new Date(incident.due_date).toLocaleString("ru-RU")}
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
            {incident.description}
          </p>
        </div>
        <div className="flex items-center gap-3 pt-4 border-t border-neutral-800/50">
          <label className="text-xs text-neutral-400">Статус:</label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(
                e.target.value as
                  | "new"
                  | "dispatched"
                  | "in_progress"
                  | "resolved"
                  | "closed",
              )
            }
            className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-sky-800"
          >
            <option value="new">Новая</option>
            <option value="dispatched">Направлена</option>
            <option value="in_progress">В работе</option>
            <option value="resolved">Решена</option>
            <option value="closed">Закрыта</option>
          </select>
          <div className="flex-1" />
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #0284C7 0%, #0EA5E9 100%)",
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
export function EDSDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "incidents" | "departments" | "dispatchers" | "comms" | "map"
  >("dashboard");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(
    null,
  );
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterDept, setFilterDept] = useState<string>("all");

  const [incidents, setIncidents] = useState<Incident[]>(MOCK_INCIDENTS);
  const [dispatchers] = useState<Dispatcher[]>(MOCK_DISPATCHERS);
  const [departments] = useState<Department[]>(MOCK_DEPARTMENTS);
  const [commChannels] = useState<CommChannel[]>(MOCK_COMM_CHANNELS);

  const stats = {
    total: incidents.length,
    new: incidents.filter((i) => i.status === "new").length,
    in_progress: incidents.filter((i) => i.status === "in_progress").length,
    dispatched: incidents.filter((i) => i.status === "dispatched").length,
    resolved: incidents.filter((i) => i.status === "resolved").length,
    closed: incidents.filter((i) => i.status === "closed").length,
    critical_active: incidents.filter(
      (i) =>
        i.priority === "critical" &&
        i.status !== "closed" &&
        i.status !== "resolved",
    ).length,
    overdue: incidents.filter(
      (i) =>
        new Date(i.due_date) < new Date() &&
        !["resolved", "closed"].includes(i.status),
    ).length,
    avg_response: "14 мин",
    departments_active: departments.filter((d) => d.active_incidents > 0)
      .length,
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleCreateIncident = (data: any) => {
    const newInc: Incident = {
      id: String(incidents.length + 1),
      incident_number: `EDS-${String(incidents.length + 1).padStart(3, "0")}`,
      title: data.title,
      description: data.description,
      category: data.category,
      priority: data.priority,
      status: "new",
      source: data.source,
      location: data.location,
      reporter: data.reporter,
      assigned_to: "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      due_date: new Date(Date.now() + 86400000).toISOString(),
      department: data.department,
    };
    setIncidents([newInc, ...incidents]);
    setShowCreateModal(false);
  };

  const getDeptIcon = (icon: string) => {
    switch (icon) {
      case "Wrench":
        return Wrench;
      case "Zap":
        return Zap;
      case "Building2":
        return Building2;
      case "AlertTriangle":
        return AlertTriangle;
      case "Shield":
        return Shield;
      case "Radio":
        return Radio;
      default:
        return Settings;
    }
  };

  const getCommIcon = (type: string) => {
    switch (type) {
      case "radio":
        return Radio;
      case "phone":
        return Phone;
      case "email":
        return Mail;
      case "chat":
        return FileText;
      default:
        return Radio;
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400">
        <Loader2 className="w-6 h-6 animate-spin mr-3" />
        Загрузка ЕДС...
      </div>
    );
  }

  const tabs = [
    { id: "dashboard" as const, label: "Обзор", icon: Monitor },
    { id: "incidents" as const, label: "Инциденты", icon: Siren },
    { id: "departments" as const, label: "Службы", icon: Building2 },
    { id: "dispatchers" as const, label: "Диспетчеры", icon: Users },
    { id: "comms" as const, label: "Каналы связи", icon: Radio },
    { id: "map" as const, label: "Аналитика", icon: BarChart3 },
  ];

  return (
    <div className="relative min-h-screen bg-black text-white">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <WaterFlowBackground />
      <ParticleBackground />

      <LeftSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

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
            <Monitor className="w-6 h-6" style={{ color: "#0284C7" }} />
            <h1 className="text-xl font-bold text-white">
              Единая диспетчерская служба
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-xs text-neutral-400">
              <Siren className="w-3 h-3" />
              <span className="text-sky-400">
                {stats.critical_active} критических
              </span>
              <span className="text-neutral-700 mx-1">|</span>
              <Bell className="w-3 h-3" />
              <span className="text-orange-400">{stats.new} новых</span>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-white text-xs font-medium hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #0284C7 0%, #0EA5E9 100%)",
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              Инцидент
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
                    ? "border-sky-600 text-white"
                    : "border-transparent text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
            <div className="flex-1" />
            <button
              className="p-2 rounded-lg hover:bg-neutral-800/50 text-neutral-400 hover:text-white"
              title="Обновить"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {activeTab !== "dashboard" && activeTab !== "map" && (
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Поиск по номеру, заголовку, месту..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-sky-900/50 text-sm"
              />
            </div>
          )}

          {/* ===== DASHBOARD ===== */}
          {activeTab === "dashboard" && (
            <div className="space-y-4">
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  {
                    label: "Всего инцидентов",
                    value: stats.total,
                    icon: ClipboardList,
                    color: "#0284C7",
                  },
                  {
                    label: "Критических активных",
                    value: stats.critical_active,
                    icon: AlertTriangle,
                    color: "#EF4444",
                  },
                  {
                    label: "В работе",
                    value: stats.in_progress,
                    icon: Clock,
                    color: "#3B82F6",
                  },
                  {
                    label: "Новых (ожидание)",
                    value: stats.new,
                    icon: Bell,
                    color: "#F97316",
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

              {/* Secondary stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="flex items-center justify-between mb-2">
                    <Truck className="w-5 h-5" style={{ color: "#8B5CF6" }} />
                    <span className="text-xs text-neutral-500">Направлено</span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {stats.dispatched}
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="flex items-center justify-between mb-2">
                    <CheckCircle
                      className="w-5 h-5"
                      style={{ color: "#22C55E" }}
                    />
                    <span className="text-xs text-neutral-500">Решено</span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {stats.resolved}
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="flex items-center justify-between mb-2">
                    <AlertCircle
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
                      style={{ color: "#22C55E" }}
                    />
                    <span className="text-xs text-neutral-500">
                      Ср. реакция
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {stats.avg_response}
                  </div>
                </div>
              </div>

              {/* Active critical + Recent incidents */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Critical Active */}
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <AlertTriangle
                      className="w-4 h-4"
                      style={{ color: "#EF4444" }}
                    />
                    Критические инциденты
                  </h3>
                  <div className="space-y-2">
                    {incidents
                      .filter(
                        (i) =>
                          i.priority === "critical" &&
                          !["resolved", "closed"].includes(i.status),
                      )
                      .map((inc) => (
                        <div
                          key={inc.id}
                          className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-900/30 cursor-pointer transition-colors border border-red-900/20"
                          onClick={() => setSelectedIncident(inc)}
                        >
                          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-white truncate">
                              {inc.title}
                            </div>
                            <div className="text-[10px] text-neutral-500">
                              {inc.location} •{" "}
                              {inc.department || "Не назначена"}
                            </div>
                          </div>
                          <StatusBadge status={inc.status} />
                        </div>
                      ))}
                    {incidents.filter(
                      (i) =>
                        i.priority === "critical" &&
                        !["resolved", "closed"].includes(i.status),
                    ).length === 0 && (
                      <div className="text-center py-8 text-neutral-600 text-sm">
                        Нет критических инцидентов ✓
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent */}
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" style={{ color: "#3B82F6" }} />
                    Последние инциденты
                  </h3>
                  <div className="space-y-2">
                    {incidents.slice(0, 5).map((inc) => (
                      <div
                        key={inc.id}
                        className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-900/30 cursor-pointer transition-colors"
                        onClick={() => setSelectedIncident(inc)}
                      >
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ background: PRIORITY_COLORS[inc.priority] }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white truncate">
                            {inc.title}
                          </div>
                          <div className="text-[10px] text-neutral-500">
                            {inc.location} • {inc.source}
                          </div>
                        </div>
                        <PriorityBadge priority={inc.priority} />
                        <StatusBadge status={inc.status} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Department overview */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Building2 className="w-4 h-4" style={{ color: "#0284C7" }} />
                  Службы на смене
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {departments
                    .filter((d) => d.staff_on_duty > 0)
                    .map((dept) => {
                      const DeptIcon = getDeptIcon(dept.icon);
                      return (
                        <div
                          key={dept.id}
                          className="flex items-center gap-3 p-3 rounded-lg bg-neutral-900/30"
                        >
                          <DeptIcon
                            className="w-5 h-5 flex-shrink-0"
                            style={{ color: DEPT_STATUS_COLORS[dept.status] }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-white truncate">
                              {dept.name}
                            </div>
                            <div className="text-[10px] text-neutral-500">
                              {dept.staff_on_duty}/{dept.staff_total} •{" "}
                              {dept.active_incidents} активных
                            </div>
                          </div>
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{
                              background: DEPT_STATUS_COLORS[dept.status],
                            }}
                          />
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {/* ===== INCIDENTS ===== */}
          {activeTab === "incidents" && (
            <div>
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <Filter className="w-4 h-4 text-neutral-500" />
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-xs focus:outline-none focus:border-sky-800"
                  >
                    <option value="all">Все статусы</option>
                    <option value="new">Новые</option>
                    <option value="dispatched">Направленные</option>
                    <option value="in_progress">В работе</option>
                    <option value="resolved">Решённые</option>
                    <option value="closed">Закрытые</option>
                  </select>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-xs focus:outline-none focus:border-sky-800"
                  >
                    <option value="all">Все приоритеты</option>
                    <option value="critical">Критический</option>
                    <option value="high">Высокий</option>
                    <option value="medium">Средний</option>
                    <option value="low">Низкий</option>
                  </select>
                  <select
                    value={filterDept}
                    onChange={(e) => setFilterDept(e.target.value)}
                    className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-xs focus:outline-none focus:border-sky-800"
                  >
                    <option value="all">Все службы</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex-1" />
                <span className="text-xs text-neutral-500">
                  {
                    incidents.filter(
                      (i) =>
                        (filterStatus === "all" || i.status === filterStatus) &&
                        (filterPriority === "all" ||
                          i.priority === filterPriority) &&
                        (filterDept === "all" || i.department === filterDept) &&
                        (!search ||
                          i.title
                            .toLowerCase()
                            .includes(search.toLowerCase()) ||
                          i.incident_number
                            .toLowerCase()
                            .includes(search.toLowerCase()) ||
                          i.location
                            .toLowerCase()
                            .includes(search.toLowerCase())),
                    ).length
                  }{" "}
                  инцидентов
                </span>
              </div>

              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-800/50">
                      {[
                        "№",
                        "Заголовок",
                        "Категория",
                        "Приоритет",
                        "Место",
                        "Служба",
                        "Статус",
                        "Срок",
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
                    {incidents
                      .filter(
                        (i) =>
                          (filterStatus === "all" ||
                            i.status === filterStatus) &&
                          (filterPriority === "all" ||
                            i.priority === filterPriority) &&
                          (filterDept === "all" ||
                            i.department === filterDept) &&
                          (!search ||
                            i.title
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            i.incident_number
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            i.location
                              .toLowerCase()
                              .includes(search.toLowerCase())),
                      )
                      .map((inc) => (
                        <tr
                          key={inc.id}
                          className="hover:bg-neutral-900/30 transition-colors"
                        >
                          <td
                            className="px-3 py-2.5 font-mono text-xs"
                            style={{ color: "#0284C7" }}
                          >
                            {inc.incident_number}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-white max-w-[200px] truncate font-medium">
                            {inc.title}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {inc.category}
                          </td>
                          <td className="px-3 py-2.5">
                            <PriorityBadge priority={inc.priority} />
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {inc.location}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-300">
                            {inc.department || "—"}
                          </td>
                          <td className="px-3 py-2.5">
                            <StatusBadge status={inc.status} />
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {new Date(inc.due_date).toLocaleDateString("ru-RU")}
                          </td>
                          <td className="px-3 py-2.5">
                            <button
                              onClick={() => setSelectedIncident(inc)}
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

          {/* ===== DEPARTMENTS ===== */}
          {activeTab === "departments" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {departments.map((dept) => {
                const DeptIcon = getDeptIcon(dept.icon);
                return (
                  <div
                    key={dept.id}
                    className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{
                          background: `${DEPT_STATUS_COLORS[dept.status]}22`,
                        }}
                      >
                        <DeptIcon
                          className="w-6 h-6"
                          style={{ color: DEPT_STATUS_COLORS[dept.status] }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-white">
                          {dept.name}
                        </div>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-medium"
                          style={{
                            color: DEPT_STATUS_COLORS[dept.status],
                            background: `${DEPT_STATUS_COLORS[dept.status]}22`,
                          }}
                        >
                          {dept.status === "normal"
                            ? "Норма"
                            : dept.status === "warning"
                              ? "Внимание"
                              : "Критично"}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs text-neutral-400">
                      <div className="flex justify-between">
                        <span>Активных инцидентов</span>
                        <span className="text-white font-medium">
                          {dept.active_incidents}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Всего за месяц</span>
                        <span className="text-white">
                          {dept.total_incidents}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ср. время реакции</span>
                        <span className="text-white">{dept.avg_response}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>На смене</span>
                        <span className="text-white">
                          {dept.staff_on_duty}/{dept.staff_total}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-neutral-800/30">
                      <div className="h-1.5 bg-neutral-900 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(dept.staff_on_duty / dept.staff_total) * 100}%`,
                            background: DEPT_STATUS_COLORS[dept.status],
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ===== DISPATCHERS ===== */}
          {activeTab === "dispatchers" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dispatchers.map((disp) => (
                <div
                  key={disp.id}
                  className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold"
                      style={{
                        background: `${DISPATCHER_STATUS_COLORS[disp.status]}22`,
                        color: DISPATCHER_STATUS_COLORS[disp.status],
                      }}
                    >
                      {disp.full_name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-white">
                        {disp.full_name}
                      </div>
                      <div className="text-xs text-neutral-400">
                        {disp.position}
                      </div>
                    </div>
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-medium"
                      style={{
                        color: DISPATCHER_STATUS_COLORS[disp.status],
                        background: `${DISPATCHER_STATUS_COLORS[disp.status]}22`,
                      }}
                    >
                      {DISPATCHER_STATUS_LABELS[disp.status]}
                    </span>
                  </div>
                  <div className="space-y-2 text-xs text-neutral-400 mb-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3 h-3" />
                      Смена: <span className="text-white">{disp.shift}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3 h-3" />
                      {disp.phone}
                    </div>
                    <div className="flex items-center gap-2">
                      <Radio className="w-3 h-3" style={{ color: "#0284C7" }} />
                      {disp.radio_channel}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-neutral-800/30 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-yellow-400" />
                      <span className="text-white font-medium">
                        {disp.rating}
                      </span>
                    </div>
                    <span className="text-neutral-500">
                      {disp.incidents_handled} обработано
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ===== COMM CHANNELS ===== */}
          {activeTab === "comms" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-800/50">
                    {[
                      "Канал",
                      "Тип",
                      "Статус",
                      "Последняя активность",
                      "Закреплён за",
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
                  {commChannels.map((ch) => {
                    const ChIcon = getCommIcon(ch.type);
                    return (
                      <tr
                        key={ch.id}
                        className="hover:bg-neutral-900/30 transition-colors"
                      >
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <ChIcon
                              className="w-4 h-4"
                              style={{ color: COMM_STATUS_COLORS[ch.status] }}
                            />
                            <span className="text-xs text-white font-medium">
                              {ch.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-neutral-400">
                          {ch.type === "radio"
                            ? "Радио"
                            : ch.type === "phone"
                              ? "Телефон"
                              : ch.type === "email"
                                ? "Email"
                                : "Чат"}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-medium"
                            style={{
                              color: COMM_STATUS_COLORS[ch.status],
                              background: `${COMM_STATUS_COLORS[ch.status]}22`,
                            }}
                          >
                            {ch.status === "active"
                              ? "Активен"
                              : ch.status === "idle"
                                ? "Ожидание"
                                : "Отключён"}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-neutral-400">
                          {new Date(ch.last_activity).toLocaleTimeString(
                            "ru-RU",
                            { hour: "2-digit", minute: "2-digit" },
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-neutral-300">
                          {ch.assigned_to}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* ===== ANALYTICS ===== */}
          {activeTab === "map" && (
            <div className="space-y-4">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="text-xs text-neutral-500 mb-1">
                    Инцидентов сегодня
                  </div>
                  <div className="text-3xl font-bold text-sky-400">
                    {stats.total}
                  </div>
                  <div className="text-[10px] text-green-500 mt-1">
                    -12% к вчера
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="text-xs text-neutral-500 mb-1">
                    Ср. время реакции
                  </div>
                  <div className="text-3xl font-bold text-green-400">
                    {stats.avg_response}
                  </div>
                  <div className="text-[10px] text-green-500 mt-1">
                    -3 мин к вчера
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="text-xs text-neutral-500 mb-1">
                    % решённых
                  </div>
                  <div className="text-3xl font-bold text-emerald-400">
                    {stats.total > 0
                      ? Math.round(
                          ((stats.resolved + stats.closed) / stats.total) * 100,
                        )
                      : 0}
                    %
                  </div>
                  <div className="text-[10px] text-green-500 mt-1">
                    +5% к вчера
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="text-xs text-neutral-500 mb-1">
                    Служб активно
                  </div>
                  <div className="text-3xl font-bold text-purple-400">
                    {stats.departments_active}/{departments.length}
                  </div>
                </div>
              </div>

              {/* Priority distribution */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Распределение по приоритетам
                  </h3>
                  <div className="space-y-3">
                    {(["critical", "high", "medium", "low"] as const).map(
                      (p) => {
                        const count = incidents.filter(
                          (i) => i.priority === p,
                        ).length;
                        const pct = Math.round(
                          (count / incidents.length) * 100,
                        );
                        return (
                          <div key={p}>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span
                                className="text-neutral-400"
                                style={{ color: PRIORITY_COLORS[p] }}
                              >
                                {p === "critical"
                                  ? "Критический"
                                  : p === "high"
                                    ? "Высокий"
                                    : p === "medium"
                                      ? "Средний"
                                      : "Низкий"}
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
                        "new",
                        "dispatched",
                        "in_progress",
                        "resolved",
                        "closed",
                      ] as const
                    ).map((s) => {
                      const count = incidents.filter(
                        (i) => i.status === s,
                      ).length;
                      const pct = Math.round((count / incidents.length) * 100);
                      const label: Record<string, string> = {
                        new: "Новая",
                        dispatched: "Направлена",
                        in_progress: "В работе",
                        resolved: "Решена",
                        closed: "Закрыта",
                      };
                      return (
                        <div key={s}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span
                              className="text-neutral-400"
                              style={{ color: STATUS_COLORS[s] }}
                            >
                              {label[s]}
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

              {/* Category breakdown */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3">
                  Инциденты по категориям
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {Array.from(new Set(incidents.map((i) => i.category))).map(
                    (cat) => {
                      const count = incidents.filter(
                        (i) => i.category === cat,
                      ).length;
                      return (
                        <div
                          key={cat}
                          className="bg-neutral-900/30 rounded-lg p-3 text-center"
                        >
                          <div className="text-lg font-bold text-white">
                            {count}
                          </div>
                          <div className="text-[10px] text-neutral-500 mt-1">
                            {cat}
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              </div>

              {/* Dispatcher leaderboard */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <TrendingUp
                    className="w-4 h-4"
                    style={{ color: "#22C55E" }}
                  />
                  Рейтинг диспетчеров
                </h3>
                <div className="space-y-2">
                  {[...dispatchers]
                    .sort((a, b) => b.rating - a.rating)
                    .map((d, idx) => (
                      <div
                        key={d.id}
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
                            background: `${DISPATCHER_STATUS_COLORS[d.status]}22`,
                            color: DISPATCHER_STATUS_COLORS[d.status],
                          }}
                        >
                          {d.full_name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white truncate">
                            {d.full_name}
                          </div>
                          <div className="text-[10px] text-neutral-500">
                            {d.position} • {d.radio_channel}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-neutral-400">
                            {d.incidents_handled} обработлено
                          </span>
                          <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-yellow-400" />
                            <span className="text-sm text-white font-medium">
                              {d.rating}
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
        <CreateIncidentModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateIncident}
        />
      )}
      {selectedIncident && (
        <IncidentDetailModal
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
        />
      )}
    </div>
  );
}
