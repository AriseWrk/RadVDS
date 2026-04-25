import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Radio,
  Home,
  ClipboardList,
  Search,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Clock,
  Phone,
  Mail,
  LogOut,
  User,
  Eye,
  Plus,
  Filter,
  X,
  Loader2,
  Siren,
  Bell,
  Calendar,
  FileText,
  MessageSquare,
  Headphones,
  BarChart3,
  TrendingUp,
  ArrowUpCircle,
  ArrowDownCircle,
  AlertTriangle,
  Users,
  Star,
  Zap,
  Printer,
  Download,
  Send,
  BookmarkPlus,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { WaterFlowBackground } from "../../components/WaterFlowBackground";
import { LeftSidebar } from "../../components/LeftSidebar";

// --- Types ---
interface DispatchCall {
  id: string;
  call_number: string;
  caller: string;
  phone: string;
  subject: string;
  description: string;
  category: string;
  priority: "low" | "medium" | "high" | "critical";
  status: "new" | "processing" | "routed" | "resolved" | "rejected";
  created_at: string;
  resolved_at: string;
  notes: string;
  route_to: string;
}

interface LogEntry {
  id: string;
  timestamp: string;
  dispatcher: string;
  type: "call" | "radio" | "event" | "alert" | "note";
  message: string;
  priority: "info" | "warning" | "critical";
}

interface ScheduleEntry {
  id: string;
  dispatcher: string;
  position: string;
  date: string;
  shift: string;
  status: "confirmed" | "pending" | "swap" | "absent";
  notes: string;
}

interface QuickNote {
  id: string;
  text: string;
  created_at: string;
  created_by: string;
  pinned: boolean;
}

// --- Constants ---
const PRIORITY_COLORS: Record<string, string> = {
  critical: "#EF4444",
  high: "#F97316",
  medium: "#F59E0B",
  low: "#22C55E",
};

const CALL_STATUS_COLORS: Record<string, string> = {
  new: "#EF4444",
  processing: "#3B82F6",
  routed: "#8B5CF6",
  resolved: "#22C55E",
  rejected: "#737373",
};

const LOG_TYPE_COLORS: Record<string, string> = {
  call: "#3B82F6",
  radio: "#8B5CF6",
  event: "#F59E0B",
  alert: "#EF4444",
  note: "#22C55E",
};

const SCHEDULE_STATUS_COLORS: Record<string, string> = {
  confirmed: "#22C55E",
  pending: "#F59E0B",
  swap: "#3B82F6",
  absent: "#EF4444",
};

// --- Mock Data ---
const MOCK_CALLS: DispatchCall[] = [
  {
    id: "1",
    call_number: "DC-001",
    caller: "Петрова М.С.",
    phone: "+7 (999) 111-22-33",
    subject: "Нет горячей воды",
    description: "В квартире 45 уже второй день нет ГВС, температура воды 20°C",
    category: "Водоснабжение",
    priority: "medium",
    status: "processing",
    created_at: "2026-04-09T09:15:00",
    resolved_at: "",
    notes: "Передано сантехникам, бригада выехала",
    route_to: "Сантехники",
  },
  {
    id: "2",
    call_number: "DC-002",
    caller: "Иванов А.К.",
    phone: "+7 (999) 222-33-44",
    subject: "Искрит розетка",
    description: "В квартире 12 при включении чайника искрит розетка на кухне",
    category: "Электрика",
    priority: "critical",
    status: "routed",
    created_at: "2026-04-09T10:00:00",
    resolved_at: "",
    notes: "Электрик назначен, выезжает",
    route_to: "Электрики",
  },
  {
    id: "3",
    call_number: "DC-003",
    caller: "Сидорова Е.В.",
    phone: "+7 (999) 333-44-55",
    subject: "Запах гари в подъезде",
    description:
      "На лестничной клетке 3 этажа ощущается запах горелой проводки",
    category: "Пожарная безопасность",
    priority: "critical",
    status: "resolved",
    created_at: "2026-04-09T08:30:00",
    resolved_at: "2026-04-09T09:00:00",
    notes: "Проверка: сгорел кабель в щитке, устранено",
    route_to: "Электрики",
  },
  {
    id: "4",
    call_number: "DC-004",
    caller: "Козлов Д.М.",
    phone: "+7 (999) 444-55-66",
    subject: "Запрос справки",
    description: "Нужна справка об отсутствии задолженности по ЖКУ",
    category: "Документы",
    priority: "low",
    status: "new",
    created_at: "2026-04-09T11:00:00",
    resolved_at: "",
    notes: "",
    route_to: "",
  },
  {
    id: "5",
    call_number: "DC-005",
    caller: "Морозова Т.П.",
    phone: "+7 (999) 555-66-77",
    subject: "Шум от соседей",
    description: "Соседи сверху делают ремонт в воскресенье, нарушение тишины",
    category: "Жалобы",
    priority: "medium",
    status: "processing",
    created_at: "2026-04-09T10:30:00",
    resolved_at: "",
    notes: "Охрана направлена для проверки",
    route_to: "Охрана",
  },
  {
    id: "6",
    call_number: "DC-006",
    caller: "Волков И.С.",
    phone: "+7 (999) 666-77-88",
    subject: "Не закрывается дверь подъезда",
    description: "Доводчик двери подъезда 2 корпуса Б не фиксирует дверь",
    category: "Домофон/СКУД",
    priority: "high",
    status: "routed",
    created_at: "2026-04-09T07:45:00",
    resolved_at: "",
    notes: "Мастер по доводчикам уведомлён",
    route_to: "Слаботочники",
  },
  {
    id: "7",
    call_number: "DC-007",
    caller: "Лебедева А.Н.",
    phone: "+7 (999) 777-88-99",
    subject: "Перерасчёт за отопление",
    description: "Вопрос по начислениям за отопление за март, завышена сумма",
    category: "Бухгалтерия",
    priority: "low",
    status: "rejected",
    created_at: "2026-04-09T08:00:00",
    resolved_at: "2026-04-09T08:20:00",
    notes: "Перенаправлено в УК, диспетчерская не занимается начислениями",
    route_to: "УК",
  },
  {
    id: "8",
    call_number: "DC-008",
    caller: "Новиков П.А.",
    phone: "+7 (999) 888-99-00",
    subject: "Протечка кровли",
    description: "После дождя течёт потолок на последнем этаже, кв. 90",
    category: "Кровля",
    priority: "high",
    status: "processing",
    created_at: "2026-04-09T09:45:00",
    resolved_at: "",
    notes: "Осмотр назначен на завтра, подставлена ёмкость",
    route_to: "Строители",
  },
];

const MOCK_LOG: LogEntry[] = [
  {
    id: "l1",
    timestamp: "2026-04-09T11:30:00",
    dispatcher: "Козлова Е.В.",
    type: "call",
    message: "Входящий: DC-004 — Запрос справки (Козлов Д.М.)",
    priority: "info",
  },
  {
    id: "l2",
    timestamp: "2026-04-09T11:25:00",
    dispatcher: "Петров С.И.",
    type: "radio",
    message: "Радио: Сантехники — бригада на объекте (корпус А, подвал)",
    priority: "info",
  },
  {
    id: "l3",
    timestamp: "2026-04-09T11:20:00",
    dispatcher: "Иванова А.П.",
    type: "alert",
    message: "Автоматика: Датчик протечки серверная — сработка",
    priority: "critical",
  },
  {
    id: "l4",
    timestamp: "2026-04-09T11:15:00",
    dispatcher: "Козлова Е.В.",
    type: "event",
    message: "Статус DC-003: resolved — Запах гари устранён",
    priority: "info",
  },
  {
    id: "l5",
    timestamp: "2026-04-09T11:10:00",
    dispatcher: "Петров С.И.",
    type: "call",
    message: "Входящий: DC-008 — Протечка кровли (Новиков П.А.)",
    priority: "warning",
  },
  {
    id: "l6",
    timestamp: "2026-04-09T11:00:00",
    dispatcher: "Иванова А.П.",
    type: "radio",
    message: "Радио: Охрана — проверка шума, подъезд 3, корпус Б",
    priority: "info",
  },
  {
    id: "l7",
    timestamp: "2026-04-09T10:50:00",
    dispatcher: "Козлова Е.В.",
    type: "note",
    message: "Заметка: Напомнить сантехникам проверить ИТП корпуса В",
    priority: "info",
  },
  {
    id: "l8",
    timestamp: "2026-04-09T10:45:00",
    dispatcher: "Петров С.И.",
    type: "call",
    message: "Входящий: DC-005 — Шум от соседей (Морозова Т.П.)",
    priority: "warning",
  },
  {
    id: "l9",
    timestamp: "2026-04-09T10:30:00",
    dispatcher: "Иванова А.П.",
    type: "event",
    message: "Смена: Иванов О.Н. заступил на дежурство (канал 2)",
    priority: "info",
  },
  {
    id: "l10",
    timestamp: "2026-04-09T10:15:00",
    dispatcher: "Козлова Е.В.",
    type: "alert",
    message: "Система: DC-002 просрочен — ожидает реакции >15 мин",
    priority: "critical",
  },
  {
    id: "l11",
    timestamp: "2026-04-09T10:00:00",
    dispatcher: "Петров С.И.",
    type: "call",
    message: "Входящий: DC-002 — Искрит розетка (Иванов А.К.)",
    priority: "critical",
  },
  {
    id: "l12",
    timestamp: "2026-04-09T09:45:00",
    dispatcher: "Козлова Е.В.",
    type: "radio",
    message: "Радио: Электрики — выехали на DC-002",
    priority: "info",
  },
];

const MOCK_SCHEDULE: ScheduleEntry[] = [
  {
    id: "s1",
    dispatcher: "Козлова Е.В.",
    position: "Старший диспетчер",
    date: "2026-04-09",
    shift: "08:00-20:00",
    status: "confirmed",
    notes: "",
  },
  {
    id: "s2",
    dispatcher: "Петров С.И.",
    position: "Диспетчер 1-й линии",
    date: "2026-04-09",
    shift: "08:00-20:00",
    status: "confirmed",
    notes: "",
  },
  {
    id: "s3",
    dispatcher: "Иванова А.П.",
    position: "Диспетчер 2-й линии",
    date: "2026-04-09",
    shift: "08:00-20:00",
    status: "confirmed",
    notes: "Перерыв 13:00-13:30",
  },
  {
    id: "s4",
    dispatcher: "Смирнов О.Н.",
    position: "Ночной диспетчер",
    date: "2026-04-09",
    shift: "20:00-08:00",
    status: "pending",
    notes: "Подтверждение ожидается",
  },
  {
    id: "s5",
    dispatcher: "Орлова Н.К.",
    position: "Диспетчер 1-й линии",
    date: "2026-04-10",
    shift: "08:00-20:00",
    status: "confirmed",
    notes: "",
  },
  {
    id: "s6",
    dispatcher: "Кузнецов Д.А.",
    position: "Диспетчер 2-й линии",
    date: "2026-04-10",
    shift: "08:00-20:00",
    status: "swap",
    notes: "Меняется с Ивановой А.П.",
  },
];

const MOCK_NOTES: QuickNote[] = [
  {
    id: "n1",
    text: "Сантехники: проверить ИТП корпуса В до 16:00",
    created_at: "2026-04-09T09:00:00",
    created_by: "Козлова Е.В.",
    pinned: true,
  },
  {
    id: "n2",
    text: "Электрики: кабель для щитка подъезда 3 — на складе",
    created_at: "2026-04-09T08:30:00",
    created_by: "Петров С.И.",
    pinned: false,
  },
  {
    id: "n3",
    text: "Напомнить жильцам корпуса Д о плановом отключении ГВС 12.04",
    created_at: "2026-04-09T10:00:00",
    created_by: "Иванова А.П.",
    pinned: true,
  },
  {
    id: "n4",
    text: "Новый контакт в газовой службе: +7 (495) 123-45-67",
    created_at: "2026-04-09T07:30:00",
    created_by: "Козлова Е.В.",
    pinned: false,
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

function CallStatusBadge({ status }: { status: string }) {
  const color = CALL_STATUS_COLORS[status] || "#737373";
  const label: Record<string, string> = {
    new: "новый",
    processing: "в работе",
    routed: "направлен",
    resolved: "решён",
    rejected: "отклонён",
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

// --- Create Call Modal ---
function CreateCallModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (data: any) => void;
}) {
  const [form, setForm] = useState({
    caller: "",
    phone: "",
    subject: "",
    description: "",
    category: "Водоснабжение",
    priority: "medium" as DispatchCall["priority"],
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
            <Headphones className="w-5 h-5" style={{ color: "#9333EA" }} />
            Регистрация звонка
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-neutral-800 text-neutral-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Заявитель *
              </label>
              <input
                type="text"
                required
                value={form.caller}
                onChange={(e) => setForm({ ...form, caller: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-800"
                placeholder="ФИО"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Телефон *
              </label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-800"
                placeholder="+7 (...)"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-neutral-400 mb-1">
              Тема *
            </label>
            <input
              type="text"
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-800"
              placeholder="Кратко"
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
              className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-800 resize-none"
              placeholder="Подробности обращения..."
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
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-800"
              >
                {[
                  "Водоснабжение",
                  "Электрика",
                  "Отопление",
                  "Пожарная безопасность",
                  "Домофон/СКУД",
                  "Кровля",
                  "Жалобы",
                  "Документы",
                  "Бухгалтерия",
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
                    priority: e.target.value as DispatchCall["priority"],
                  })
                }
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-800"
              >
                <option value="low">Низкий</option>
                <option value="medium">Средний</option>
                <option value="high">Высокий</option>
                <option value="critical">Критический</option>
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
                background: "linear-gradient(135deg, #9333EA 0%, #A855F7 100%)",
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

// --- Call Detail Modal ---
function CallDetailModal({
  call,
  onClose,
}: {
  call: DispatchCall;
  onClose: () => void;
}) {
  const [status, setStatus] = useState(call.status);
  const [routeTo, setRouteTo] = useState(call.route_to);
  const [notes, setNotes] = useState(call.notes);
  const statusLabel: Record<string, string> = {
    new: "Новый",
    processing: "В работе",
    routed: "Направлен",
    resolved: "Решён",
    rejected: "Отклонён",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-neutral-950 border border-neutral-800 rounded-2xl w-full max-w-2xl mx-4 p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs" style={{ color: "#9333EA" }}>
              {call.call_number}
            </span>
            <h2 className="text-lg font-bold text-white">{call.subject}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-neutral-800 text-neutral-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center gap-2 mb-6">
          <PriorityBadge priority={call.priority} />
          <CallStatusBadge status={status} />
          <span className="text-xs text-neutral-500 ml-auto">
            {call.category}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">Заявитель</span>
              <span className="text-white">{call.caller}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Телефон</span>
              <span className="text-white">{call.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Направлен</span>
              <span className="text-white">{routeTo || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Создан</span>
              <span className="text-white">
                {new Date(call.created_at).toLocaleString("ru-RU")}
              </span>
            </div>
            {call.resolved_at && (
              <div className="flex justify-between">
                <span className="text-neutral-500">Решён</span>
                <span className="text-white">
                  {new Date(call.resolved_at).toLocaleString("ru-RU")}
                </span>
              </div>
            )}
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Статус
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as
                      | "new"
                      | "processing"
                      | "routed"
                      | "resolved"
                      | "rejected",
                  )
                }
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-800"
              >
                <option value="new">Новый</option>
                <option value="processing">В работе</option>
                <option value="routed">Направлен</option>
                <option value="resolved">Решён</option>
                <option value="rejected">Отклонён</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Направить в службу
              </label>
              <select
                value={routeTo}
                onChange={(e) => setRouteTo(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-800"
              >
                <option value="">— Не направлено —</option>
                {[
                  "Сантехники",
                  "Электрики",
                  "Охрана",
                  "Слаботочники",
                  "Строители",
                  "УК",
                  "Бухгалтерия",
                ].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-xs text-neutral-400 mb-1">
            Описание
          </label>
          <p className="text-sm text-neutral-300 bg-neutral-900/50 p-3 rounded-lg">
            {call.description}
          </p>
        </div>
        <div className="mb-4">
          <label className="block text-xs text-neutral-400 mb-1">
            Заметки диспетчера
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-800 resize-none"
            placeholder="Добавить заметку..."
          />
        </div>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90"
            style={{
              background: "linear-gradient(135deg, #9333EA 0%, #A855F7 100%)",
            }}
          >
            Сохранить и закрыть
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Add Note Modal ---
function AddNoteModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(text);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-neutral-950 border border-neutral-800 rounded-2xl w-full max-w-md mx-4 p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BookmarkPlus className="w-5 h-5" style={{ color: "#9333EA" }} />
            Новая заметка
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-neutral-800 text-neutral-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-purple-800 resize-none"
            placeholder="Текст заметки..."
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-sm hover:bg-neutral-800"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #9333EA 0%, #A855F7 100%)",
              }}
            >
              Добавить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- Main Component ---
export function DispatcherDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "calls" | "log" | "schedule" | "notes"
  >("dashboard");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCreateCall, setShowCreateCall] = useState(false);
  const [showAddNote, setShowAddNote] = useState(false);
  const [selectedCall, setSelectedCall] = useState<DispatchCall | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [logFilter, setLogFilter] = useState<string>("all");

  const [calls, setCalls] = useState<DispatchCall[]>(MOCK_CALLS);
  const [log] = useState<LogEntry[]>(MOCK_LOG);
  const [schedule] = useState<ScheduleEntry[]>(MOCK_SCHEDULE);
  const [notes, setNotes] = useState<QuickNote[]>(MOCK_NOTES);

  const stats = {
    total_calls: calls.length,
    new_calls: calls.filter((c) => c.status === "new").length,
    processing: calls.filter((c) => c.status === "processing").length,
    routed: calls.filter((c) => c.status === "routed").length,
    resolved: calls.filter((c) => c.status === "resolved").length,
    rejected: calls.filter((c) => c.status === "rejected").length,
    critical_active: calls.filter(
      (c) =>
        c.priority === "critical" &&
        !["resolved", "rejected"].includes(c.status),
    ).length,
    avg_resolution: "22 мин",
    calls_today: calls.length,
    on_duty: schedule.filter(
      (s) => s.date === "2026-04-09" && s.status === "confirmed",
    ).length,
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleCreateCall = (data: any) => {
    const newCall: DispatchCall = {
      id: String(calls.length + 1),
      call_number: `DC-${String(calls.length + 1).padStart(3, "0")}`,
      caller: data.caller,
      phone: data.phone,
      subject: data.subject,
      description: data.description,
      category: data.category,
      priority: data.priority,
      status: "new",
      created_at: new Date().toISOString(),
      resolved_at: "",
      notes: "",
      route_to: "",
    };
    setCalls([newCall, ...calls]);
    setShowCreateCall(false);
  };

  const handleAddNote = (text: string) => {
    const newNote: QuickNote = {
      id: `n${notes.length + 1}`,
      text,
      created_at: new Date().toISOString(),
      created_by: user?.username || "Диспетчер",
      pinned: false,
    };
    setNotes([newNote, ...notes]);
    setShowAddNote(false);
  };

  const togglePin = (id: string) => {
    setNotes(notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)));
  };

  const getLogIcon = (type: string) => {
    switch (type) {
      case "call":
        return Phone;
      case "radio":
        return Radio;
      case "event":
        return Zap;
      case "alert":
        return AlertTriangle;
      case "note":
        return FileText;
      default:
        return FileText;
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400">
        <Loader2 className="w-6 h-6 animate-spin mr-3" />
        Загрузка диспетчерской...
      </div>
    );
  }

  const tabs = [
    { id: "dashboard" as const, label: "Обзор", icon: Radio },
    { id: "calls" as const, label: "Звонки/Заявки", icon: Headphones },
    { id: "log" as const, label: "Журнал событий", icon: FileText },
    { id: "schedule" as const, label: "Расписание", icon: Calendar },
    { id: "notes" as const, label: "Заметки", icon: MessageSquare },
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
            <Radio className="w-6 h-6" style={{ color: "#9333EA" }} />
            <h1 className="text-xl font-bold text-white">Диспетчерская</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-xs text-neutral-400">
              <Headphones className="w-3 h-3" />
              <span className="text-purple-400">{stats.new_calls} новых</span>
              <span className="text-neutral-700 mx-1">|</span>
              <AlertTriangle className="w-3 h-3" />
              <span className="text-red-400">
                {stats.critical_active} критич.
              </span>
            </div>
            <button
              onClick={() => setShowCreateCall(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-white text-xs font-medium hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #9333EA 0%, #A855F7 100%)",
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              Звонок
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
                    ? "border-purple-600 text-white"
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

          {activeTab !== "dashboard" && activeTab !== "notes" && (
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Поиск..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-purple-900/50 text-sm"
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
                    label: "Звонков сегодня",
                    value: stats.calls_today,
                    icon: Phone,
                    color: "#9333EA",
                  },
                  {
                    label: "Новых (ожидание)",
                    value: stats.new_calls,
                    icon: Bell,
                    color: "#EF4444",
                  },
                  {
                    label: "В работе",
                    value: stats.processing,
                    icon: Clock,
                    color: "#3B82F6",
                  },
                  {
                    label: "Решено",
                    value: stats.resolved,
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

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="flex items-center justify-between mb-2">
                    <ArrowUpCircle
                      className="w-5 h-5"
                      style={{ color: "#F97316" }}
                    />
                    <span className="text-xs text-neutral-500">Направлено</span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {stats.routed}
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="flex items-center justify-between mb-2">
                    <TrendingUp
                      className="w-5 h-5"
                      style={{ color: "#8B5CF6" }}
                    />
                    <span className="text-xs text-neutral-500">
                      Ср. время решения
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {stats.avg_resolution}
                  </div>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4 animate-slide-up">
                  <div className="flex items-center justify-between mb-2">
                    <Users className="w-5 h-5" style={{ color: "#22C55E" }} />
                    <span className="text-xs text-neutral-500">На смене</span>
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {stats.on_duty}
                  </div>
                </div>
              </div>

              {/* Active critical calls */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <AlertTriangle
                      className="w-4 h-4"
                      style={{ color: "#EF4444" }}
                    />
                    Критические обращения
                  </h3>
                  <div className="space-y-2">
                    {calls
                      .filter(
                        (c) =>
                          c.priority === "critical" &&
                          !["resolved", "rejected"].includes(c.status),
                      )
                      .map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-900/30 cursor-pointer transition-colors border border-red-900/20"
                          onClick={() => setSelectedCall(c)}
                        >
                          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs text-white truncate">
                              {c.subject}
                            </div>
                            <div className="text-[10px] text-neutral-500">
                              {c.caller} • {c.route_to || "Не направлено"}
                            </div>
                          </div>
                          <CallStatusBadge status={c.status} />
                        </div>
                      ))}
                    {calls.filter(
                      (c) =>
                        c.priority === "critical" &&
                        !["resolved", "rejected"].includes(c.status),
                    ).length === 0 && (
                      <div className="text-center py-8 text-neutral-600 text-sm">
                        Нет критических ✓
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent calls */}
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" style={{ color: "#3B82F6" }} />
                    Последние звонки
                  </h3>
                  <div className="space-y-2">
                    {calls.slice(0, 5).map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-neutral-900/30 cursor-pointer transition-colors"
                        onClick={() => setSelectedCall(c)}
                      >
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ background: PRIORITY_COLORS[c.priority] }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white truncate">
                            {c.subject}
                          </div>
                          <div className="text-[10px] text-neutral-500">
                            {c.caller} • {c.category}
                          </div>
                        </div>
                        <PriorityBadge priority={c.priority} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent log */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4" style={{ color: "#9333EA" }} />
                  Последние события
                </h3>
                <div className="space-y-2">
                  {log.slice(0, 5).map((entry) => {
                    const EntryIcon = getLogIcon(entry.type);
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-neutral-900/30"
                      >
                        <EntryIcon
                          className="w-4 h-4 flex-shrink-0"
                          style={{ color: LOG_TYPE_COLORS[entry.type] }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white truncate">
                            {entry.message}
                          </div>
                          <div className="text-[10px] text-neutral-500">
                            {entry.dispatcher} •{" "}
                            {new Date(entry.timestamp).toLocaleTimeString(
                              "ru-RU",
                              { hour: "2-digit", minute: "2-digit" },
                            )}
                          </div>
                        </div>
                        {entry.priority === "critical" && (
                          <AlertTriangle className="w-3 h-3 text-red-500 flex-shrink-0 animate-pulse" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ===== CALLS ===== */}
          {activeTab === "calls" && (
            <div>
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <Filter className="w-4 h-4 text-neutral-500" />
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-xs focus:outline-none focus:border-purple-800"
                  >
                    <option value="all">Все статусы</option>
                    <option value="new">Новые</option>
                    <option value="processing">В работе</option>
                    <option value="routed">Направлены</option>
                    <option value="resolved">Решённые</option>
                    <option value="rejected">Отклонённые</option>
                  </select>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-xs focus:outline-none focus:border-purple-800"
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
                    calls.filter(
                      (c) =>
                        (filterStatus === "all" || c.status === filterStatus) &&
                        (filterPriority === "all" ||
                          c.priority === filterPriority) &&
                        (!search ||
                          c.subject
                            .toLowerCase()
                            .includes(search.toLowerCase()) ||
                          c.call_number
                            .toLowerCase()
                            .includes(search.toLowerCase()) ||
                          c.caller
                            .toLowerCase()
                            .includes(search.toLowerCase())),
                    ).length
                  }{" "}
                  звонков
                </span>
              </div>

              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-800/50">
                      {[
                        "№",
                        "Тема",
                        "Заявитель",
                        "Категория",
                        "Приоритет",
                        "Направлен",
                        "Статус",
                        "Время",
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
                    {calls
                      .filter(
                        (c) =>
                          (filterStatus === "all" ||
                            c.status === filterStatus) &&
                          (filterPriority === "all" ||
                            c.priority === filterPriority) &&
                          (!search ||
                            c.subject
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            c.call_number
                              .toLowerCase()
                              .includes(search.toLowerCase()) ||
                            c.caller
                              .toLowerCase()
                              .includes(search.toLowerCase())),
                      )
                      .map((c) => (
                        <tr
                          key={c.id}
                          className="hover:bg-neutral-900/30 transition-colors"
                        >
                          <td
                            className="px-3 py-2.5 font-mono text-xs"
                            style={{ color: "#9333EA" }}
                          >
                            {c.call_number}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-white max-w-[180px] truncate font-medium">
                            {c.subject}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {c.caller}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {c.category}
                          </td>
                          <td className="px-3 py-2.5">
                            <PriorityBadge priority={c.priority} />
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-300">
                            {c.route_to || "—"}
                          </td>
                          <td className="px-3 py-2.5">
                            <CallStatusBadge status={c.status} />
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral-400">
                            {new Date(c.created_at).toLocaleTimeString(
                              "ru-RU",
                              { hour: "2-digit", minute: "2-digit" },
                            )}
                          </td>
                          <td className="px-3 py-2.5">
                            <button
                              onClick={() => setSelectedCall(c)}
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

          {/* ===== LOG ===== */}
          {activeTab === "log" && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-neutral-500" />
                  <select
                    value={logFilter}
                    onChange={(e) => setLogFilter(e.target.value)}
                    className="px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-xs focus:outline-none focus:border-purple-800"
                  >
                    <option value="all">Все типы</option>
                    <option value="call">Звонки</option>
                    <option value="radio">Радио</option>
                    <option value="event">События</option>
                    <option value="alert">Оповещения</option>
                    <option value="note">Заметки</option>
                  </select>
                </div>
                <div className="flex-1" />
                <button className="flex items-center gap-2 px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-white text-xs hover:bg-neutral-800">
                  <Download className="w-3.5 h-3.5" />
                  Экспорт
                </button>
              </div>

              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <div className="space-y-2">
                  {log
                    .filter(
                      (entry) =>
                        logFilter === "all" || entry.type === logFilter,
                    )
                    .filter(
                      (entry) =>
                        !search ||
                        entry.message
                          .toLowerCase()
                          .includes(search.toLowerCase()) ||
                        entry.dispatcher
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                    )
                    .map((entry) => {
                      const EntryIcon = getLogIcon(entry.type);
                      return (
                        <div
                          key={entry.id}
                          className="flex items-start gap-3 p-3 rounded-lg hover:bg-neutral-900/30 transition-colors"
                        >
                          <div className="mt-0.5">
                            <EntryIcon
                              className="w-4 h-4 flex-shrink-0"
                              style={{ color: LOG_TYPE_COLORS[entry.type] }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-white">
                              {entry.message}
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-[10px] text-neutral-500">
                              <span>{entry.dispatcher}</span>
                              <span>•</span>
                              <span>
                                {new Date(entry.timestamp).toLocaleString(
                                  "ru-RU",
                                )}
                              </span>
                              <span>•</span>
                              <span
                                style={{ color: LOG_TYPE_COLORS[entry.type] }}
                              >
                                {entry.type === "call"
                                  ? "Звонок"
                                  : entry.type === "radio"
                                    ? "Радио"
                                    : entry.type === "event"
                                      ? "Событие"
                                      : entry.type === "alert"
                                        ? "Оповещение"
                                        : "Заметка"}
                              </span>
                            </div>
                          </div>
                          {entry.priority === "critical" && (
                            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 animate-pulse mt-0.5" />
                          )}
                          {entry.priority === "warning" && (
                            <Bell className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {/* ===== SCHEDULE ===== */}
          {activeTab === "schedule" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-800/50">
                    {[
                      "Диспетчер",
                      "Должность",
                      "Дата",
                      "Смена",
                      "Статус",
                      "Примечания",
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
                  {schedule.map((entry) => (
                    <tr
                      key={entry.id}
                      className="hover:bg-neutral-900/30 transition-colors"
                    >
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                            style={{
                              background: `${SCHEDULE_STATUS_COLORS[entry.status]}22`,
                              color: SCHEDULE_STATUS_COLORS[entry.status],
                            }}
                          >
                            {entry.dispatcher
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </div>
                          <span className="text-xs text-white font-medium">
                            {entry.dispatcher}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-neutral-400">
                        {entry.position}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-white">
                        {new Date(entry.date).toLocaleDateString("ru-RU")}
                      </td>
                      <td className="px-3 py-2.5 text-xs text-neutral-300">
                        {entry.shift}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-medium"
                          style={{
                            color: SCHEDULE_STATUS_COLORS[entry.status],
                            background: `${SCHEDULE_STATUS_COLORS[entry.status]}22`,
                          }}
                        >
                          {entry.status === "confirmed"
                            ? "Подтверждён"
                            : entry.status === "pending"
                              ? "Ожидание"
                              : entry.status === "swap"
                                ? "Замена"
                                : "Отсутствует"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-xs text-neutral-400">
                        {entry.notes || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ===== NOTES ===== */}
          {activeTab === "notes" && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-1" />
                <button
                  onClick={() => setShowAddNote(true)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-white text-xs font-medium hover:opacity-90"
                  style={{
                    background:
                      "linear-gradient(135deg, #9333EA 0%, #A855F7 100%)",
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Заметка
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {notes
                  .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))
                  .map((note) => (
                    <div
                      key={note.id}
                      className={`bg-neutral-950/60 border rounded-xl p-4 animate-slide-up ${note.pinned ? "border-purple-800/50" : "border-neutral-800/50"}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {note.pinned && (
                            <Star className="w-3 h-3 text-yellow-400" />
                          )}
                          <span className="text-[10px] text-neutral-500">
                            {note.created_by} •{" "}
                            {new Date(note.created_at).toLocaleString("ru-RU")}
                          </span>
                        </div>
                        <button
                          onClick={() => togglePin(note.id)}
                          className={`p-1 rounded hover:bg-neutral-800 transition-colors ${note.pinned ? "text-yellow-400" : "text-neutral-600 hover:text-neutral-400"}`}
                          title={note.pinned ? "Открепить" : "Закрепить"}
                        >
                          <Star className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-sm text-neutral-300">{note.text}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {showCreateCall && (
        <CreateCallModal
          onClose={() => setShowCreateCall(false)}
          onSubmit={handleCreateCall}
        />
      )}
      {showAddNote && (
        <AddNoteModal
          onClose={() => setShowAddNote(false)}
          onSubmit={handleAddNote}
        />
      )}
      {selectedCall && (
        <CallDetailModal
          call={selectedCall}
          onClose={() => setSelectedCall(null)}
        />
      )}
    </div>
  );
}
