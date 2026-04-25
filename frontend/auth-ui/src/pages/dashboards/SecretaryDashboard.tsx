import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  User,
  Home,
  Phone,
  Calendar,
  FileText,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  Mail,
  Building2,
  MessageSquare,
  Printer,
  Download,
  Edit,
  Trash2,
  Plus,
  Eye,
  TrendingUp,
  BookOpen,
  Briefcase,
  Bookmark,
  Bell,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";
import { getRoleDisplayName } from "../../utils/roles";

// ============================================
// Types
// ============================================

interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  location: string;
  organizer: string;
  participants: string[];
  status: "scheduled" | "in_progress" | "completed" | "cancelled" | "postponed";
  priority: "low" | "medium" | "high" | "critical";
  agenda?: string;
  notes?: string;
}

interface IncomingCall {
  id: string;
  caller: string;
  organization: string;
  phone: string;
  time: string;
  purpose: string;
  status: "answered" | "missed" | "forwarded" | "voicemail";
  priority: "low" | "medium" | "high" | "critical";
  forwardedTo?: string;
  notes?: string;
}

interface Document {
  id: string;
  title: string;
  docType: "incoming" | "outgoing" | "internal" | "order" | "memo" | "contract";
  status: "registered" | "in_progress" | "signed" | "sent" | "archived";
  author: string;
  recipient: string;
  registrationDate: string;
  deadline?: string;
  pages: number;
  priority: "low" | "medium" | "high" | "critical";
}

interface Task {
  id: string;
  title: string;
  description: string;
  assignedBy: string;
  assignedTo: string;
  status: "pending" | "in_progress" | "completed" | "overdue";
  priority: "low" | "medium" | "high" | "critical";
  deadline: string;
  createdDate: string;
  completionDate?: string;
}

interface Contact {
  id: string;
  name: string;
  position: string;
  organization: string;
  phone: string;
  email: string;
  category: "internal" | "partner" | "government" | "client" | "media";
  notes?: string;
}

// ============================================
// Mock Data
// ============================================

const MOCK_MEETINGS: Meeting[] = [
  {
    id: "MT-001",
    title: "Совещание по итогам квартала",
    date: "2026-04-13",
    time: "10:00",
    duration: "2 часа",
    location: "Переговорная №1, 4 этаж",
    organizer: "Президент компании",
    participants: [
      "Технический директор",
      "Отдел кадров",
      "Бухгалтерия",
      "Юр. отдел",
    ],
    status: "scheduled",
    priority: "critical",
    agenda: "Обсуждение результатов Q1, планирование Q2",
  },
  {
    id: "MT-002",
    title: "Встреча с подрядчиком — СтройМонтаж",
    date: "2026-04-14",
    time: "14:00",
    duration: "1 час",
    location: "Кабинет Президента",
    organizer: "Секретарь",
    participants: ["Президент компании", "ООО СтройМонтаж (представитель)"],
    status: "scheduled",
    priority: "high",
    agenda: "Подписание доп. соглашения к договору",
  },
  {
    id: "MT-003",
    title: "Еженедельная планёрка руководства",
    date: "2026-04-15",
    time: "09:00",
    duration: "1.5 часа",
    location: "Зал заседаний",
    organizer: "Секретарь",
    participants: ["Все руководители отделов"],
    status: "scheduled",
    priority: "high",
    agenda: "Текущие вопросы, статус проектов",
  },
  {
    id: "MT-004",
    title: "Аудит информационной безопасности",
    date: "2026-04-10",
    time: "11:00",
    duration: "3 часа",
    location: "Серверная, 2 этаж",
    organizer: "Системное администрирование",
    participants: ["Системный администратор", "Юр. отдел"],
    status: "completed",
    priority: "medium",
    agenda: "Проверка соответствия требованиям ИБ",
  },
  {
    id: "MT-005",
    title: "Презентация нового ПО",
    date: "2026-04-12",
    time: "15:00",
    duration: "1 час",
    location: "Переговорная №2",
    organizer: "IT-отдел",
    participants: ["Руководители отделов"],
    status: "postponed",
    priority: "low",
    notes: "Перенесено на следующую неделю",
  },
];

const MOCK_CALLS: IncomingCall[] = [
  {
    id: "CALL-001",
    caller: "Петров Алексей Васильевич",
    organization: "ООО «СтройМонтаж»",
    phone: "+7 (495) 123-45-67",
    time: "2026-04-12 09:30",
    purpose: "Вопрос по договору подряда",
    status: "answered",
    priority: "high",
    notes: "Передано Юр. отделу для подготовки ответа",
  },
  {
    id: "CALL-002",
    caller: "Сидорова М.А.",
    organization: "Гос. инспекция труда",
    phone: "+7 (495) 987-65-43",
    time: "2026-04-12 10:15",
    purpose: "Запрос документов для проверки",
    status: "forwarded",
    priority: "critical",
    forwardedTo: "Отдел кадров",
  },
  {
    id: "CALL-003",
    caller: "Неизвестный абонент",
    organization: "—",
    phone: "+7 (495) 555-12-34",
    time: "2026-04-12 11:00",
    purpose: "Коммерческое предложение",
    status: "missed",
    priority: "low",
  },
  {
    id: "CALL-004",
    caller: "Козлов Дмитрий Иванович",
    organization: "Внутренний",
    phone: "доб. 205",
    time: "2026-04-12 11:30",
    purpose: "Запись на приём к Президенту",
    status: "answered",
    priority: "medium",
    notes: "Записан на 15 апреля, 14:00",
  },
  {
    id: "CALL-005",
    caller: "Иванов Сергей Петрович",
    organization: "ООО «Медиа-Информ»",
    phone: "+7 (495) 111-22-33",
    time: "2026-04-12 12:00",
    purpose: "Приглашение на пресс-конференцию",
    status: "voicemail",
    priority: "low",
  },
];

const MOCK_DOCUMENTS: Document[] = [
  {
    id: "DOC-001",
    title: "Входящее — Запрос Гос. инспекции труда",
    docType: "incoming",
    status: "in_progress",
    author: "Гос. инспекция труда",
    recipient: "Отдел кадров",
    registrationDate: "2026-04-12",
    deadline: "2026-04-20",
    pages: 3,
    priority: "critical",
  },
  {
    id: "DOC-002",
    title: "Исходящее — Ответ ООО «СтройМонтаж»",
    docType: "outgoing",
    status: "signed",
    author: "Юр. отдел",
    recipient: "ООО «СтройМонтаж»",
    registrationDate: "2026-04-11",
    pages: 5,
    priority: "high",
  },
  {
    id: "DOC-003",
    title: "Приказ №45 — О проведении инвентаризации",
    docType: "order",
    status: "registered",
    author: "Президент компании",
    recipient: "Все отделы",
    registrationDate: "2026-04-12",
    deadline: "2026-04-15",
    pages: 2,
    priority: "high",
  },
  {
    id: "DOC-004",
    title: "Служебная записка — закупка оборудования",
    docType: "memo",
    status: "in_progress",
    author: "IT-отдел",
    recipient: "Президент компании",
    registrationDate: "2026-04-10",
    pages: 4,
    priority: "medium",
  },
  {
    id: "DOC-005",
    title: "Договор аренды — Бизнес-Центр",
    docType: "contract",
    status: "archived",
    author: "Юр. отдел",
    recipient: "Архив",
    registrationDate: "2025-06-01",
    pages: 18,
    priority: "low",
  },
];

const MOCK_TASKS: Task[] = [
  {
    id: "TSK-001",
    title: "Подготовить повестку совещания",
    description:
      "Составить и разослать повестку совещания по итогам квартала всем участникам",
    assignedBy: "Президент компании",
    assignedTo: "Секретарь",
    status: "in_progress",
    priority: "critical",
    deadline: "2026-04-13 09:00",
    createdDate: "2026-04-10",
  },
  {
    id: "TSK-002",
    title: "Заказать канцелярские принадлежности",
    description: "Ежемесячная закупка канцелярских товаров для офисов",
    assignedBy: "Адм. отдел",
    assignedTo: "Секретарь",
    status: "pending",
    priority: "low",
    deadline: "2026-04-20",
    createdDate: "2026-04-11",
  },
  {
    id: "TSK-003",
    title: "Организовать приём делегации",
    description:
      "Подготовить переговорную, кофе, материалы для встречи с партнёрами из Китая",
    assignedBy: "Президент компании",
    assignedTo: "Секретарь",
    status: "pending",
    priority: "high",
    deadline: "2026-04-18",
    createdDate: "2026-04-12",
  },
  {
    id: "TSK-004",
    title: "Обновить справочник контактов",
    description: "Внести изменения в контактную базу сотрудников и партнёров",
    assignedBy: "Секретарь",
    assignedTo: "Секретарь",
    status: "completed",
    priority: "medium",
    deadline: "2026-04-12",
    createdDate: "2026-04-05",
    completionDate: "2026-04-11",
  },
  {
    id: "TSK-005",
    title: "Расслать уведомления о проверке",
    description:
      "Оповестить все отделы о предстоящей проверке Гос. инспекции труда",
    assignedBy: "Отдел кадров",
    assignedTo: "Секретарь",
    status: "overdue",
    priority: "critical",
    deadline: "2026-04-11",
    createdDate: "2026-04-10",
  },
];

const MOCK_CONTACTS: Contact[] = [
  {
    id: "CNT-001",
    name: "Петров Алексей Васильевич",
    position: "Генеральный директор",
    organization: "ООО «СтройМонтаж»",
    phone: "+7 (495) 123-45-67",
    email: "petrov@stroymontazh.ru",
    category: "partner",
  },
  {
    id: "CNT-002",
    name: "Смирнова Елена Константиновна",
    position: "Инспектор",
    organization: "Гос. инспекция труда",
    phone: "+7 (495) 987-65-43",
    email: "smirnova@git.gov.ru",
    category: "government",
  },
  {
    id: "CNT-003",
    name: "Иванов Сергей Петрович",
    position: "Главный редактор",
    organization: "ООО «Медиа-Информ»",
    phone: "+7 (495) 111-22-33",
    email: "ivanov@mediainfo.ru",
    category: "media",
  },
  {
    id: "CNT-004",
    name: "Козлов Дмитрий Иванович",
    position: "Руководитель отдела",
    organization: "Внутренний",
    phone: "доб. 205",
    email: "kozlov@company.ru",
    category: "internal",
  },
];

// ============================================
// Constants
// ============================================

const DOC_TYPE_LABELS: Record<string, string> = {
  incoming: "Входящий",
  outgoing: "Исходящий",
  internal: "Внутренний",
  order: "Приказ",
  memo: "Служебная записка",
  contract: "Договор",
};

const CALL_STATUS_LABELS: Record<string, string> = {
  answered: "Принят",
  missed: "Пропущен",
  forwarded: "Переадресован",
  voicemail: "Голосовое сообщение",
};

const PRIORITY_COLORS: Record<string, string> = {
  low: "#22C55E",
  medium: "#F59E0B",
  high: "#F97316",
  critical: "#EF4444",
};

const PRIORITY_LABELS: Record<string, string> = {
  low: "Низкий",
  medium: "Средний",
  high: "Высокий",
  critical: "Критический",
};

const STATUS_COLORS: Record<string, string> = {
  scheduled: "#3B82F6",
  in_progress: "#F59E0B",
  completed: "#22C55E",
  cancelled: "#6B7280",
  postponed: "#8B5CF6",
  registered: "#3B82F6",
  signed: "#22C55E",
  sent: "#0EA5E9",
  archived: "#4B5563",
  pending: "#F59E0B",
  overdue: "#EF4444",
  answered: "#22C55E",
  missed: "#EF4444",
  forwarded: "#0EA5E9",
  voicemail: "#8B5CF6",
};

const STATUS_LABELS: Record<string, string> = {
  scheduled: "Запланирован",
  in_progress: "В процессе",
  completed: "Завершён",
  cancelled: "Отменён",
  postponed: "Перенесён",
  registered: "Зарегистрирован",
  signed: "Подписан",
  sent: "Отправлен",
  archived: "Архив",
  pending: "Ожидание",
  overdue: "Просрочен",
  answered: "Принят",
  missed: "Пропущен",
  forwarded: "Переадресован",
  voicemail: "Голосовое",
};

const CATEGORY_LABELS: Record<string, string> = {
  internal: "Внутренний",
  partner: "Партнёр",
  government: "Гос. орган",
  client: "Клиент",
  media: "СМИ",
};

// ============================================
// Modal Component
// ============================================

function Modal({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border mx-4"
        style={{
          background: "linear-gradient(135deg, #1a1a0a 0%, #2a2a0f 100%)",
          borderColor: "rgba(139,92,246,0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-6 py-4 border-b flex items-center justify-between sticky top-0 z-10"
          style={{
            background: "rgba(26,26,10,0.95)",
            borderColor: "rgba(139,92,246,0.2)",
            backdropFilter: "blur(10px)",
          }}
        >
          <h3 className="text-white font-semibold text-lg">{title}</h3>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white transition-colors"
          >
            <XCircle className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ============================================
// Main Dashboard Component
// ============================================

export function SecretaryDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "meetings" | "calls" | "documents" | "tasks" | "contacts"
  >("meetings");
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Statistics
  const totalMeetings = MOCK_MEETINGS.length;
  const scheduledMeetings = MOCK_MEETINGS.filter(
    (m) => m.status === "scheduled",
  ).length;
  const totalCalls = MOCK_CALLS.length;
  const missedCalls = MOCK_CALLS.filter((c) => c.status === "missed").length;
  const totalDocuments = MOCK_DOCUMENTS.length;
  const pendingDocs = MOCK_DOCUMENTS.filter(
    (d) => d.status === "in_progress" || d.status === "registered",
  ).length;
  const totalTasks = MOCK_TASKS.length;
  const completedTasks = MOCK_TASKS.filter(
    (t) => t.status === "completed",
  ).length;
  const overdueTasks = MOCK_TASKS.filter((t) => t.status === "overdue").length;
  const criticalMeetings = MOCK_MEETINGS.filter(
    (m) => m.priority === "critical",
  ).length;

  // Filtered data
  const filteredMeetings = MOCK_MEETINGS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.organizer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const filteredCalls = MOCK_CALLS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.caller.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.purpose.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const filteredDocuments = MOCK_DOCUMENTS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const filteredTasks = MOCK_TASKS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.assignedBy.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const filteredContacts = MOCK_CONTACTS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.organization.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSearch;
  });

  const displayName = getRoleDisplayName("Секретарь");

  // ============================================
  // Tabs
  // ============================================

  const tabs = [
    {
      id: "meetings" as const,
      label: "Встречи",
      icon: Calendar,
      count: totalMeetings,
    },
    { id: "calls" as const, label: "Звонки", icon: Phone, count: totalCalls },
    {
      id: "documents" as const,
      label: "Документы",
      icon: FileText,
      count: totalDocuments,
    },
    {
      id: "tasks" as const,
      label: "Задачи",
      icon: Briefcase,
      count: totalTasks,
    },
    {
      id: "contacts" as const,
      label: "Контакты",
      icon: Bookmark,
      count: MOCK_CONTACTS.length,
    },
  ];

  // ============================================
  // Render Stats Row
  // ============================================

  const renderStatsRow = () => {
    if (activeTab === "meetings") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={Calendar}
            label="Всего встреч"
            value={totalMeetings}
            color="#8B5CF6"
          />
          <StatCard
            icon={Clock}
            label="Запланированы"
            value={scheduledMeetings}
            color="#3B82F6"
          />
          <StatCard
            icon={AlertCircle}
            label="Критические"
            value={criticalMeetings}
            color="#EF4444"
          />
          <StatCard
            icon={CheckCircle}
            label="Завершены"
            value={MOCK_MEETINGS.filter((m) => m.status === "completed").length}
            color="#22C55E"
          />
        </div>
      );
    }
    if (activeTab === "calls") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={Phone}
            label="Всего звонков"
            value={totalCalls}
            color="#0EA5E9"
          />
          <StatCard
            icon={CheckCircle}
            label="Приняты"
            value={MOCK_CALLS.filter((c) => c.status === "answered").length}
            color="#22C55E"
          />
          <StatCard
            icon={XCircle}
            label="Пропущены"
            value={missedCalls}
            color="#EF4444"
          />
          <StatCard
            icon={MessageSquare}
            label="Переадресованы"
            value={MOCK_CALLS.filter((c) => c.status === "forwarded").length}
            color="#8B5CF6"
          />
        </div>
      );
    }
    if (activeTab === "documents") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={FileText}
            label="Всего документов"
            value={totalDocuments}
            color="#D97706"
          />
          <StatCard
            icon={Clock}
            label="В работе"
            value={pendingDocs}
            color="#F59E0B"
          />
          <StatCard
            icon={CheckCircle}
            label="Подписаны"
            value={MOCK_DOCUMENTS.filter((d) => d.status === "signed").length}
            color="#22C55E"
          />
          <StatCard
            icon={ArchiveIcon}
            label="Архив"
            value={MOCK_DOCUMENTS.filter((d) => d.status === "archived").length}
            color="#4B5563"
          />
        </div>
      );
    }
    if (activeTab === "tasks") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={Briefcase}
            label="Всего задач"
            value={totalTasks}
            color="#7C3AED"
          />
          <StatCard
            icon={Clock}
            label="В работе"
            value={MOCK_TASKS.filter((t) => t.status === "in_progress").length}
            color="#F59E0B"
          />
          <StatCard
            icon={CheckCircle}
            label="Завершены"
            value={completedTasks}
            color="#22C55E"
          />
          <StatCard
            icon={AlertCircle}
            label="Просрочены"
            value={overdueTasks}
            color="#EF4444"
          />
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard
          icon={Bookmark}
          label="Всего контактов"
          value={MOCK_CONTACTS.length}
          color="#059669"
        />
        <StatCard
          icon={Building2}
          label="Партнёры"
          value={MOCK_CONTACTS.filter((c) => c.category === "partner").length}
          color="#3B82F6"
        />
        <StatCard
          icon={Bell}
          label="Гос. органы"
          value={
            MOCK_CONTACTS.filter((c) => c.category === "government").length
          }
          color="#EF4444"
        />
      </div>
    );
  };

  // ============================================
  // Render Tab Content
  // ============================================

  const renderTabContent = () => {
    switch (activeTab) {
      case "meetings":
        return renderMeetings();
      case "calls":
        return renderCalls();
      case "documents":
        return renderDocuments();
      case "tasks":
        return renderTasks();
      case "contacts":
        return renderContacts();
      default:
        return null;
    }
  };

  // ============================================
  // Meetings
  // ============================================

  function renderMeetings() {
    return (
      <div className="space-y-4">
        {filteredMeetings.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(15,10,20,0.6)",
              borderColor: `${PRIORITY_COLORS[item.priority]}30`,
            }}
            onClick={() => {
              setSelectedItem(item);
              setModalType("meeting");
              setShowModal(true);
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${PRIORITY_COLORS[item.priority]}25` }}
              >
                <Calendar
                  className="w-5 h-5"
                  style={{ color: PRIORITY_COLORS[item.priority] }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span
                    className="text-xs font-mono"
                    style={{ color: PRIORITY_COLORS[item.priority] }}
                  >
                    {item.id}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: `${STATUS_COLORS[item.status]}20`,
                      color: STATUS_COLORS[item.status],
                    }}
                  >
                    {STATUS_LABELS[item.status]}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: `${PRIORITY_COLORS[item.priority]}20`,
                      color: PRIORITY_COLORS[item.priority],
                    }}
                  >
                    {PRIORITY_LABELS[item.priority]}
                  </span>
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {item.title}
                </h4>
                {item.agenda && (
                  <p className="text-neutral-500 text-xs mb-2 line-clamp-1">
                    {item.agenda}
                  </p>
                )}
                <div className="flex items-center gap-4 text-xs text-neutral-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {item.date} {item.time} ({item.duration})
                  </span>
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    {item.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {item.participants.length} уч.
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredMeetings.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Встреч не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // Calls
  // ============================================

  function renderCalls() {
    return (
      <div className="space-y-4">
        {filteredCalls.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(15,10,20,0.6)",
              borderColor: `${PRIORITY_COLORS[item.priority]}30`,
            }}
            onClick={() => {
              setSelectedItem(item);
              setModalType("call");
              setShowModal(true);
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${STATUS_COLORS[item.status]}25` }}
              >
                <Phone
                  className="w-5 h-5"
                  style={{ color: STATUS_COLORS[item.status] }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-xs font-mono text-neutral-400">
                    {item.id}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: `${STATUS_COLORS[item.status]}20`,
                      color: STATUS_COLORS[item.status],
                    }}
                  >
                    {CALL_STATUS_LABELS[item.status]}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: `${PRIORITY_COLORS[item.priority]}20`,
                      color: PRIORITY_COLORS[item.priority],
                    }}
                  >
                    {PRIORITY_LABELS[item.priority]}
                  </span>
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {item.caller}
                </h4>
                <p className="text-neutral-500 text-xs mb-1">{item.purpose}</p>
                <div className="flex items-center gap-4 text-xs text-neutral-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {item.phone}
                  </span>
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    {item.organization}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {item.time}
                  </span>
                  {item.forwardedTo && (
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />→ {item.forwardedTo}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredCalls.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <Phone className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Звонков не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // Documents
  // ============================================

  function renderDocuments() {
    return (
      <div className="space-y-4">
        {filteredDocuments.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(15,10,20,0.6)",
              borderColor: `${PRIORITY_COLORS[item.priority]}30`,
            }}
            onClick={() => {
              setSelectedItem(item);
              setModalType("document");
              setShowModal(true);
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${STATUS_COLORS[item.status]}25` }}
              >
                <FileText
                  className="w-5 h-5"
                  style={{ color: STATUS_COLORS[item.status] }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-xs font-mono text-neutral-400">
                    {item.id}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: `${STATUS_COLORS[item.status]}20`,
                      color: STATUS_COLORS[item.status],
                    }}
                  >
                    {STATUS_LABELS[item.status]}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400">
                    {DOC_TYPE_LABELS[item.docType]}
                  </span>
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {item.title}
                </h4>
                <div className="flex items-center gap-4 text-xs text-neutral-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    От: {item.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    Кому: {item.recipient}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {item.registrationDate}
                  </span>
                  {item.deadline && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Дедлайн: {item.deadline}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredDocuments.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Документов не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // Tasks
  // ============================================

  function renderTasks() {
    return (
      <div className="space-y-4">
        {filteredTasks.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(15,10,20,0.6)",
              borderColor: `${PRIORITY_COLORS[item.priority]}30`,
            }}
            onClick={() => {
              setSelectedItem(item);
              setModalType("task");
              setShowModal(true);
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${STATUS_COLORS[item.status]}25` }}
              >
                <Briefcase
                  className="w-5 h-5"
                  style={{ color: STATUS_COLORS[item.status] }}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-xs font-mono text-neutral-400">
                    {item.id}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: `${STATUS_COLORS[item.status]}20`,
                      color: STATUS_COLORS[item.status],
                    }}
                  >
                    {STATUS_LABELS[item.status]}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: `${PRIORITY_COLORS[item.priority]}20`,
                      color: PRIORITY_COLORS[item.priority],
                    }}
                  >
                    {PRIORITY_LABELS[item.priority]}
                  </span>
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {item.title}
                </h4>
                <p className="text-neutral-500 text-xs mb-2 line-clamp-2">
                  {item.description}
                </p>
                <div className="flex items-center gap-4 text-xs text-neutral-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    От: {item.assignedBy}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Дедлайн: {item.deadline}
                  </span>
                  {item.completionDate && (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      {item.completionDate}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredTasks.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Задач не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // Contacts
  // ============================================

  function renderContacts() {
    return (
      <div className="space-y-4">
        {filteredContacts.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(15,10,20,0.6)",
              borderColor: "rgba(5,150,105,0.2)",
            }}
            onClick={() => {
              setSelectedItem(item);
              setModalType("contact");
              setShowModal(true);
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(5,150,105,0.2)" }}
              >
                <User className="w-5 h-5" style={{ color: "#059669" }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-xs font-mono text-neutral-400">
                    {item.id}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
                    {CATEGORY_LABELS[item.category]}
                  </span>
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {item.name}
                </h4>
                <p className="text-neutral-500 text-xs mb-2">
                  {item.position}, {item.organization}
                </p>
                <div className="flex items-center gap-4 text-xs text-neutral-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {item.phone}
                  </span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    {item.email}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredContacts.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <Bookmark className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Контактов не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // Modal Content
  // ============================================

  const renderModalContent = () => {
    if (!selectedItem) return null;

    if (modalType === "meeting") {
      const item = selectedItem as Meeting;
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${PRIORITY_COLORS[item.priority]}20`,
                color: PRIORITY_COLORS[item.priority],
              }}
            >
              {PRIORITY_LABELS[item.priority]}
            </span>
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${STATUS_COLORS[item.status]}20`,
                color: STATUS_COLORS[item.status],
              }}
            >
              {STATUS_LABELS[item.status]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Дата:</span>
              <p className="text-white">
                {item.date} {item.time} ({item.duration})
              </p>
            </div>
            <div>
              <span className="text-neutral-500">Место:</span>
              <p className="text-white">{item.location}</p>
            </div>
            <div>
              <span className="text-neutral-500">Организатор:</span>
              <p className="text-white">{item.organizer}</p>
            </div>
            <div>
              <span className="text-neutral-500">Участники:</span>
              <p className="text-white">{item.participants.length} чел.</p>
            </div>
          </div>
          {item.agenda && (
            <div>
              <span className="text-neutral-500 text-sm">Повестка:</span>
              <p className="text-white text-sm mt-1">{item.agenda}</p>
            </div>
          )}
          <div>
            <span className="text-neutral-500 text-sm">Участники:</span>
            <div className="flex flex-wrap gap-1 mt-2">
              {item.participants.map((p: string) => (
                <span
                  key={p}
                  className="text-xs px-2 py-1 rounded-full bg-neutral-800 text-neutral-300"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
          {item.notes && (
            <div>
              <span className="text-neutral-500 text-sm">Заметки:</span>
              <p className="text-amber-400 text-sm mt-1">{item.notes}</p>
            </div>
          )}
        </div>
      );
    }

    if (modalType === "call") {
      const item = selectedItem as IncomingCall;
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${STATUS_COLORS[item.status]}20`,
                color: STATUS_COLORS[item.status],
              }}
            >
              {CALL_STATUS_LABELS[item.status]}
            </span>
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${PRIORITY_COLORS[item.priority]}20`,
                color: PRIORITY_COLORS[item.priority],
              }}
            >
              {PRIORITY_LABELS[item.priority]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Звонивший:</span>
              <p className="text-white">{item.caller}</p>
            </div>
            <div>
              <span className="text-neutral-500">Организация:</span>
              <p className="text-white">{item.organization}</p>
            </div>
            <div>
              <span className="text-neutral-500">Телефон:</span>
              <p className="text-white">{item.phone}</p>
            </div>
            <div>
              <span className="text-neutral-500">Время:</span>
              <p className="text-white">{item.time}</p>
            </div>
          </div>
          <div>
            <span className="text-neutral-500 text-sm">Цель звонка:</span>
            <p className="text-white text-sm mt-1">{item.purpose}</p>
          </div>
          {item.forwardedTo && (
            <div>
              <span className="text-neutral-500 text-sm">Переадресован:</span>
              <p className="text-blue-400 text-sm mt-1">{item.forwardedTo}</p>
            </div>
          )}
          {item.notes && (
            <div>
              <span className="text-neutral-500 text-sm">Заметки:</span>
              <p className="text-amber-400 text-sm mt-1">{item.notes}</p>
            </div>
          )}
        </div>
      );
    }

    if (modalType === "document") {
      const item = selectedItem as Document;
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${STATUS_COLORS[item.status]}20`,
                color: STATUS_COLORS[item.status],
              }}
            >
              {STATUS_LABELS[item.status]}
            </span>
            <span className="text-xs px-2 py-1 rounded-full bg-amber-500/10 text-amber-400">
              {DOC_TYPE_LABELS[item.docType]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Автор:</span>
              <p className="text-white">{item.author}</p>
            </div>
            <div>
              <span className="text-neutral-500">Получатель:</span>
              <p className="text-white">{item.recipient}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дата регистрации:</span>
              <p className="text-white">{item.registrationDate}</p>
            </div>
            <div>
              <span className="text-neutral-500">Страниц:</span>
              <p className="text-white">{item.pages}</p>
            </div>
            {item.deadline && (
              <div>
                <span className="text-neutral-500">Дедлайн:</span>
                <p className="text-white">{item.deadline}</p>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (modalType === "task") {
      const item = selectedItem as Task;
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${STATUS_COLORS[item.status]}20`,
                color: STATUS_COLORS[item.status],
              }}
            >
              {STATUS_LABELS[item.status]}
            </span>
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${PRIORITY_COLORS[item.priority]}20`,
                color: PRIORITY_COLORS[item.priority],
              }}
            >
              {PRIORITY_LABELS[item.priority]}
            </span>
          </div>
          <p className="text-neutral-400 text-sm">{item.description}</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Назначил:</span>
              <p className="text-white">{item.assignedBy}</p>
            </div>
            <div>
              <span className="text-neutral-500">Исполнитель:</span>
              <p className="text-white">{item.assignedTo}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дедлайн:</span>
              <p className="text-white">{item.deadline}</p>
            </div>
            <div>
              <span className="text-neutral-500">Создана:</span>
              <p className="text-white">{item.createdDate}</p>
            </div>
            {item.completionDate && (
              <div>
                <span className="text-neutral-500">Завершена:</span>
                <p className="text-white">{item.completionDate}</p>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (modalType === "contact") {
      const item = selectedItem as Contact;
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400">
              {CATEGORY_LABELS[item.category]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">ФИО:</span>
              <p className="text-white">{item.name}</p>
            </div>
            <div>
              <span className="text-neutral-500">Должность:</span>
              <p className="text-white">{item.position}</p>
            </div>
            <div>
              <span className="text-neutral-500">Организация:</span>
              <p className="text-white">{item.organization}</p>
            </div>
            <div>
              <span className="text-neutral-500">Телефон:</span>
              <p className="text-white">{item.phone}</p>
            </div>
            <div className="col-span-2">
              <span className="text-neutral-500">Email:</span>
              <p className="text-white">{item.email}</p>
            </div>
          </div>
          {item.notes && (
            <div>
              <span className="text-neutral-500 text-sm">Заметки:</span>
              <p className="text-amber-400 text-sm mt-1">{item.notes}</p>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  const modalTitles: Record<string, string> = {
    meeting: "Детали встречи",
    call: "Детали звонка",
    document: "Документ",
    task: "Задача",
    contact: "Контакт",
  };

  // ============================================
  // Main Render
  // ============================================

  return (
    <div className="min-h-screen relative overflow-hidden">
      <ParticleBackground />

      <div className="relative z-10 flex min-h-screen">
        {/* Left Sidebar */}
        <LeftSidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Main Content */}
        <div
          className={`flex-1 transition-all duration-300 ${
            sidebarCollapsed ? "ml-16" : "ml-64"
          }`}
          style={{
            background:
              "linear-gradient(135deg, rgba(10,10,20,0.97) 0%, rgba(15,15,30,0.95) 100%)",
          }}
        >
          <div className="p-6">
            {/* Header */}
            <header className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate("/dashboard/admin")}
                  className="w-10 h-10 rounded-xl border border-neutral-700 bg-neutral-900/50 hover:bg-neutral-800/50 flex items-center justify-center transition-all"
                >
                  <Home className="w-5 h-5 text-neutral-400" />
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                    <Phone className="w-7 h-7" style={{ color: "#8B5CF6" }} />
                    {displayName}
                  </h1>
                  <p className="text-neutral-400 text-sm mt-1">
                    Административная поддержка и управление документооборотом
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-900/50">
                  <User className="w-4 h-4 text-neutral-400" />
                  <span className="text-white text-sm">{user?.username}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn-secondary flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Stats Cards */}
            {renderStatsRow()}

            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6 gap-4">
              {/* Tabs */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-900/50 border border-neutral-800">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setSearchQuery("");
                        setFilterStatus("all");
                      }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                        activeTab === tab.id
                          ? "text-white"
                          : "text-neutral-400 hover:text-white"
                      }`}
                      style={
                        activeTab === tab.id
                          ? {
                              background: "rgba(139,92,246,0.2)",
                              boxShadow: "0 2px 8px rgba(139,92,246,0.15)",
                            }
                          : {}
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{tab.label}</span>
                      <span
                        className="text-xs px-1.5 py-0.5 rounded-full"
                        style={{
                          background:
                            activeTab === tab.id
                              ? "rgba(139,92,246,0.3)"
                              : "rgba(100,100,100,0.3)",
                        }}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search & Filter */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Поиск..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 text-sm rounded-xl border border-neutral-700 bg-neutral-900/50 text-white placeholder:text-neutral-600 focus:outline-none focus:border-purple-500/50 w-48"
                  />
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 text-sm rounded-xl border border-neutral-700 bg-neutral-900/50 text-white focus:outline-none focus:border-purple-500/50"
                >
                  <option value="all">Все статусы</option>
                  {activeTab === "meetings" && (
                    <>
                      <option value="scheduled">Запланирован</option>
                      <option value="in_progress">В процессе</option>
                      <option value="completed">Завершён</option>
                      <option value="cancelled">Отменён</option>
                      <option value="postponed">Перенесён</option>
                    </>
                  )}
                  {activeTab === "calls" && (
                    <>
                      <option value="answered">Принят</option>
                      <option value="missed">Пропущен</option>
                      <option value="forwarded">Переадресован</option>
                      <option value="voicemail">Голосовое</option>
                    </>
                  )}
                  {activeTab === "documents" && (
                    <>
                      <option value="registered">Зарегистрирован</option>
                      <option value="in_progress">В работе</option>
                      <option value="signed">Подписан</option>
                      <option value="sent">Отправлен</option>
                      <option value="archived">Архив</option>
                    </>
                  )}
                  {activeTab === "tasks" && (
                    <>
                      <option value="pending">Ожидание</option>
                      <option value="in_progress">В работе</option>
                      <option value="completed">Завершена</option>
                      <option value="overdue">Просрочен</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* Tab Content */}
            {renderTabContent()}
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setSelectedItem(null);
        }}
        title={modalTitles[modalType] || "Детали"}
      >
        {renderModalContent()}
      </Modal>
    </div>
  );
}

// ============================================
// Stat Card Component
// ============================================

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{
        background: `linear-gradient(135deg, ${color}10 0%, ${color}05 100%)`,
        borderColor: `${color}25`,
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <Icon className="w-5 h-5" style={{ color }} />
        {typeof value === "number" && value > 0 && (
          <TrendingUp className="w-4 h-4" style={{ color: `${color}80` }} />
        )}
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-neutral-400 mt-1">{label}</p>
    </div>
  );
}

// Archive icon workaround (not exported from lucide in some versions)
function ArchiveIcon(props: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="20" height="5" x="2" y="3" rx="1" />
      <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
      <path d="M10 12h4" />
    </svg>
  );
}
