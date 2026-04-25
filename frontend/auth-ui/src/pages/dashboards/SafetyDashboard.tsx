import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  User,
  Shield,
  Home,
  ShieldCheck,
  FileText,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  HardHat,
  Eye,
  Plus,
  Search,
  Filter,
  Download,
  Edit,
  Trash2,
  BarChart3,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  BookOpen,
  ClipboardList,
  Award,
  AlertOctagon,
  EyeOff,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { WaterFlowBackground } from "../../components/WaterFlowBackground";
import { LeftSidebar } from "../../components/LeftSidebar";
import { getRoleDisplayName } from "../../utils/roles";

// ============================================
// Types
// ============================================

interface SafetyIncident {
  id: string;
  title: string;
  description: string;
  type: "injury" | "near_miss" | "hazard" | "violation" | "fire" | "chemical";
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "investigating" | "resolved" | "closed";
  location: string;
  reportedBy: string;
  reportedDate: string;
  assignedTo?: string;
  photos?: number;
  witnesses?: number;
}

interface SafetyInstruction {
  id: string;
  title: string;
  code: string;
  category:
    | "general"
    | "electrical"
    | "height"
    | "chemical"
    | "fire"
    | "equipment";
  status: "active" | "draft" | "archived";
  lastUpdated: string;
  reviewDate: string;
  applicableRoles: string[];
}

interface TrainingRecord {
  id: string;
  employeeName: string;
  employeePosition: string;
  trainingType: "induction" | "periodic" | "target" | "unscheduled";
  topic: string;
  dateCompleted: string;
  nextReviewDate: string;
  result: "passed" | "failed" | "pending";
  instructor: string;
  hours: number;
}

interface PPEIssue {
  id: string;
  employeeName: string;
  employeeDepartment: string;
  ppeType:
    | "helmet"
    | "gloves"
    | "glasses"
    | "boots"
    | "vest"
    | "respirator"
    | "harness";
  issueDate: string;
  expiryDate: string;
  quantity: number;
  status: "issued" | "returned" | "expired" | "overdue";
  notes?: string;
}

interface SafetyChecklist {
  id: string;
  title: string;
  location: string;
  inspector: string;
  inspectionDate: string;
  totalItems: number;
  passedItems: number;
  failedItems: number;
  status: "scheduled" | "in_progress" | "completed" | "overdue";
  priority: "low" | "medium" | "high";
}

// ============================================
// Mock Data
// ============================================

const MOCK_INCIDENTS: SafetyIncident[] = [
  {
    id: "INC-001",
    title: "Падение работника с высоты 3м",
    description:
      "Работник сорвался с подмостей при выполнении кровельных работ. Использовал страховочный пояс, но он не был закреплен.",
    type: "injury",
    severity: "critical",
    status: "investigating",
    location: "Корпус А, крыша",
    reportedBy: "Иванов С.П.",
    reportedDate: "2026-04-10 14:30",
    assignedTo: "Петров А.В.",
    photos: 5,
    witnesses: 3,
  },
  {
    id: "INC-002",
    title: "Разлив химического вещества",
    description:
      "Произошла утечка растворителя из повреждённой тары в складском помещении.",
    type: "chemical",
    severity: "high",
    status: "open",
    location: "Склад №2",
    reportedBy: "Сидорова М.А.",
    reportedDate: "2026-04-11 09:15",
    photos: 3,
  },
  {
    id: "INC-003",
    title: "Работа на электрооборудовании без допуска",
    description:
      "Обнаружен работник без группы допуска, выполняющий подключение электрощита.",
    type: "violation",
    severity: "high",
    status: "resolved",
    location: "Электрощитовая, корпус Б",
    reportedBy: "Козлов Д.И.",
    reportedDate: "2026-04-09 16:45",
    assignedTo: "Смирнова Е.К.",
  },
  {
    id: "INC-004",
    title: "Почти упал предмет с высоты",
    description:
      "Гаечный ключ упал с лесов, работники находились в опасной зоне.",
    type: "near_miss",
    severity: "medium",
    status: "closed",
    location: "Стройплощадка, участок 3",
    reportedBy: "Морозов В.Н.",
    reportedDate: "2026-04-08 11:20",
    assignedTo: "Иванов С.П.",
    witnesses: 2,
  },
  {
    id: "INC-005",
    title: "Повреждена ограждение опасной зоны",
    description:
      "Обнаружено повреждение защитного ограждения на перепаде высот.",
    type: "hazard",
    severity: "medium",
    status: "open",
    location: "Техэтаж, корпус В",
    reportedBy: "Новикова А.С.",
    reportedDate: "2026-04-12 08:00",
  },
];

const MOCK_INSTRUCTIONS: SafetyInstruction[] = [
  {
    id: "INST-001",
    title: "Общие требования охраны труда",
    code: "ИОТ-001",
    category: "general",
    status: "active",
    lastUpdated: "2026-01-15",
    reviewDate: "2027-01-15",
    applicableRoles: ["Все работники"],
  },
  {
    id: "INST-002",
    title: "Охрана труда при работе на высоте",
    code: "ИОТ-012",
    category: "height",
    status: "active",
    lastUpdated: "2026-02-20",
    reviewDate: "2027-02-20",
    applicableRoles: ["Монтажники", "Кровельщики", "Маляры"],
  },
  {
    id: "INST-003",
    title: "Электробезопасность (до 1000В)",
    code: "ИОТ-025",
    category: "electrical",
    status: "active",
    lastUpdated: "2025-11-10",
    reviewDate: "2026-11-10",
    applicableRoles: ["Электромонтёры", "Слесари"],
  },
  {
    id: "INST-004",
    title: "Пожарная безопасность на объекте",
    code: "ИОТ-040",
    category: "fire",
    status: "active",
    lastUpdated: "2026-03-01",
    reviewDate: "2027-03-01",
    applicableRoles: ["Все работники"],
  },
  {
    id: "INST-005",
    title: "Работа с химическими веществами",
    code: "ИОТ-033",
    category: "chemical",
    status: "draft",
    lastUpdated: "2026-04-05",
    reviewDate: "2027-04-05",
    applicableRoles: ["Лаборанты", "Складские работники"],
  },
];

const MOCK_TRAININGS: TrainingRecord[] = [
  {
    id: "TR-001",
    employeeName: "Сидоров Алексей Петрович",
    employeePosition: "Монтажник",
    trainingType: "periodic",
    topic: "Работа на высоте",
    dateCompleted: "2026-03-15",
    nextReviewDate: "2026-09-15",
    result: "passed",
    instructor: "Петров А.В.",
    hours: 16,
  },
  {
    id: "TR-002",
    employeeName: "Козлов Дмитрий Иванович",
    employeePosition: "Электромонтёр",
    trainingType: "periodic",
    topic: "Электробезопасность (II группа)",
    dateCompleted: "2026-04-01",
    nextReviewDate: "2027-04-01",
    result: "passed",
    instructor: "Смирнова Е.К.",
    hours: 72,
  },
  {
    id: "TR-003",
    employeeName: "Новикова Анна Сергеевна",
    employeePosition: "Маляр",
    trainingType: "induction",
    topic: "Вводный инструктаж",
    dateCompleted: "2026-04-10",
    nextReviewDate: "2026-07-10",
    result: "passed",
    instructor: "Иванов С.П.",
    hours: 8,
  },
  {
    id: "TR-004",
    employeeName: "Морозов Виктор Николаевич",
    employeePosition: "Слесарь",
    trainingType: "unscheduled",
    topic: "Пожарная безопасность",
    dateCompleted: "2026-04-08",
    nextReviewDate: "2026-10-08",
    result: "failed",
    instructor: "Козлов Д.И.",
    hours: 4,
  },
];

const MOCK_PPE_ISSUES: PPEIssue[] = [
  {
    id: "PPE-001",
    employeeName: "Сидоров А.П.",
    employeeDepartment: "Монтажный участок №1",
    ppeType: "helmet",
    issueDate: "2026-01-15",
    expiryDate: "2027-01-15",
    quantity: 1,
    status: "issued",
  },
  {
    id: "PPE-002",
    employeeName: "Козлов Д.И.",
    employeeDepartment: "Электромонтаж",
    ppeType: "gloves",
    issueDate: "2026-03-01",
    expiryDate: "2026-06-01",
    quantity: 3,
    status: "issued",
  },
  {
    id: "PPE-003",
    employeeName: "Новикова А.С.",
    employeeDepartment: "Отделочные работы",
    ppeType: "respirator",
    issueDate: "2025-10-01",
    expiryDate: "2026-04-01",
    quantity: 2,
    status: "expired",
    notes: "Требуется замена фильтров",
  },
  {
    id: "PPE-004",
    employeeName: "Морозов В.Н.",
    employeeDepartment: "Кровельные работы",
    ppeType: "harness",
    issueDate: "2026-02-01",
    expiryDate: "2026-08-01",
    quantity: 1,
    status: "issued",
  },
];

const MOCK_CHECKLISTS: SafetyChecklist[] = [
  {
    id: "CHK-001",
    title: "Проверка строительных лесов",
    location: "Корпус А, фасад",
    inspector: "Петров А.В.",
    inspectionDate: "2026-04-13",
    totalItems: 25,
    passedItems: 0,
    failedItems: 0,
    status: "scheduled",
    priority: "high",
  },
  {
    id: "CHK-002",
    title: "Проверка электрощитовых",
    location: "Корпус Б, В, Г",
    inspector: "Смирнова Е.К.",
    inspectionDate: "2026-04-12",
    totalItems: 30,
    passedItems: 28,
    failedItems: 2,
    status: "completed",
    priority: "high",
  },
  {
    id: "CHK-003",
    title: "Проверка средств пожаротушения",
    location: "Все корпуса",
    inspector: "Иванов С.П.",
    inspectionDate: "2026-04-10",
    totalItems: 45,
    passedItems: 43,
    failedItems: 2,
    status: "completed",
    priority: "medium",
  },
  {
    id: "CHK-004",
    title: "Проверка СИЗ работников",
    location: "Все участки",
    inspector: "Козлов Д.И.",
    inspectionDate: "2026-04-08",
    totalItems: 60,
    passedItems: 52,
    failedItems: 8,
    status: "completed",
    priority: "medium",
  },
];

// ============================================
// Constants
// ============================================

const INCIDENT_TYPE_LABELS: Record<string, string> = {
  injury: "Несчастный случай",
  near_miss: "Почти происшествие",
  hazard: "Опасное условие",
  violation: "Нарушение",
  fire: "Пожар",
  chemical: "Химическая авария",
};

const SEVERITY_COLORS: Record<string, string> = {
  low: "#22C55E",
  medium: "#F59E0B",
  high: "#F97316",
  critical: "#EF4444",
};

const SEVERITY_LABELS: Record<string, string> = {
  low: "Низкая",
  medium: "Средняя",
  high: "Высокая",
  critical: "Критическая",
};

const STATUS_COLORS: Record<string, string> = {
  open: "#EF4444",
  investigating: "#F59E0B",
  resolved: "#22C55E",
  closed: "#6B7280",
  active: "#22C55E",
  draft: "#737373",
  archived: "#4B5563",
  passed: "#22C55E",
  failed: "#EF4444",
  pending: "#F59E0B",
  issued: "#22C55E",
  returned: "#6B7280",
  expired: "#EF4444",
  overdue: "#DC2626",
  scheduled: "#3B82F6",
  in_progress: "#F59E0B",
  completed: "#22C55E",
};

const STATUS_LABELS: Record<string, string> = {
  open: "Открыт",
  investigating: "Расследуется",
  resolved: "Решён",
  closed: "Закрыт",
  active: "Действует",
  draft: "Черновик",
  archived: "Архив",
  passed: "Сдан",
  failed: "Не сдан",
  pending: "Ожидание",
  issued: "Выдан",
  returned: "Возвращён",
  expired: "Истёк",
  overdue: "Просрочен",
  scheduled: "Запланирован",
  in_progress: "В процессе",
  completed: "Завершён",
};

const INSTRUCTION_CATEGORY_LABELS: Record<string, string> = {
  general: "Общие",
  electrical: "Электро",
  height: "Высота",
  chemical: "Химия",
  fire: "Пожарная",
  equipment: "Оборудование",
};

const TRAINING_TYPE_LABELS: Record<string, string> = {
  induction: "Вводный",
  periodic: "Периодический",
  target: "Целевой",
  unscheduled: "Внеплановый",
};

const PPE_TYPE_LABELS: Record<string, string> = {
  helmet: "Каска",
  gloves: "Перчатки",
  glasses: "Очки",
  boots: "Ботинки",
  vest: "Жилет",
  respirator: "Респиратор",
  harness: "Страховочная привязь",
};

// ============================================
// Reusable Card Component
// ============================================

function Card({
  title,
  icon: Icon,
  children,
  className = "",
}: {
  title: string;
  icon?: React.ElementType;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border overflow-hidden ${className}`}
      style={{
        background:
          "linear-gradient(135deg, rgba(30,10,10,0.9) 0%, rgba(40,15,15,0.85) 100%)",
        borderColor: "rgba(220,38,38,0.2)",
      }}
    >
      <div
        className="px-5 py-4 border-b flex items-center gap-3"
        style={{ borderColor: "rgba(220,38,38,0.15)" }}
      >
        {Icon && (
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(220,38,38,0.2)" }}
          >
            <Icon className="w-4 h-4" style={{ color: "#EF4444" }} />
          </div>
        )}
        <h3 className="text-white font-semibold text-base">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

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
          background: "linear-gradient(135deg, #1a0a0a 0%, #2a0f0f 100%)",
          borderColor: "rgba(220,38,38,0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-6 py-4 border-b flex items-center justify-between sticky top-0 z-10"
          style={{
            background: "rgba(26,10,10,0.95)",
            borderColor: "rgba(220,38,38,0.2)",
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

export function SafetyDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "incidents" | "instructions" | "trainings" | "ppe" | "checklists"
  >("incidents");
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
  const totalIncidents = MOCK_INCIDENTS.length;
  const openIncidents = MOCK_INCIDENTS.filter(
    (i) => i.status !== "closed",
  ).length;
  const criticalIncidents = MOCK_INCIDENTS.filter(
    (i) => i.severity === "critical",
  ).length;
  const resolvedIncidents = MOCK_INCIDENTS.filter(
    (i) => i.status === "resolved" || i.status === "closed",
  ).length;
  const totalTrainings = MOCK_TRAININGS.length;
  const passedTrainings = MOCK_TRAININGS.filter(
    (t) => t.result === "passed",
  ).length;
  const failedTrainings = MOCK_TRAININGS.filter(
    (t) => t.result === "failed",
  ).length;
  const activeInstructions = MOCK_INSTRUCTIONS.filter(
    (i) => i.status === "active",
  ).length;
  const expiredPPE = MOCK_PPE_ISSUES.filter(
    (p) => p.status === "expired" || p.status === "overdue",
  ).length;
  const completedChecklists = MOCK_CHECKLISTS.filter(
    (c) => c.status === "completed",
  ).length;

  // Filtered data
  const filteredIncidents = MOCK_INCIDENTS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const filteredInstructions = MOCK_INSTRUCTIONS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const filteredTrainings = MOCK_TRAININGS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.topic.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.result === filterStatus;
    return matchSearch && matchStatus;
  });

  const filteredPPE = MOCK_PPE_ISSUES.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.employeeDepartment.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const filteredChecklists = MOCK_CHECKLISTS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const displayName = getRoleDisplayName("Охрана труда");

  // ============================================
  // Tabs
  // ============================================

  const tabs = [
    {
      id: "incidents" as const,
      label: "Происшествия",
      icon: AlertTriangle,
      count: totalIncidents,
    },
    {
      id: "instructions" as const,
      label: "Инструкции",
      icon: BookOpen,
      count: MOCK_INSTRUCTIONS.length,
    },
    {
      id: "trainings" as const,
      label: "Обучения",
      icon: Award,
      count: totalTrainings,
    },
    {
      id: "ppe" as const,
      label: "СИЗ",
      icon: HardHat,
      count: MOCK_PPE_ISSUES.length,
    },
    {
      id: "checklists" as const,
      label: "Проверки",
      icon: ClipboardList,
      count: MOCK_CHECKLISTS.length,
    },
  ];

  // ============================================
  // Render Stats Row
  // ============================================

  const renderStatsRow = () => {
    if (activeTab === "incidents") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={AlertTriangle}
            label="Всего происшествий"
            value={totalIncidents}
            color="#EF4444"
          />
          <StatCard
            icon={Clock}
            label="Открытые"
            value={openIncidents}
            color="#F59E0B"
          />
          <StatCard
            icon={AlertOctagon}
            label="Критические"
            value={criticalIncidents}
            color="#DC2626"
          />
          <StatCard
            icon={CheckCircle}
            label="Решённые"
            value={resolvedIncidents}
            color="#22C55E"
          />
        </div>
      );
    }
    if (activeTab === "trainings") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={Award}
            label="Всего обучений"
            value={totalTrainings}
            color="#3B82F6"
          />
          <StatCard
            icon={CheckCircle}
            label="Сдали"
            value={passedTrainings}
            color="#22C55E"
          />
          <StatCard
            icon={XCircle}
            label="Не сдали"
            value={failedTrainings}
            color="#EF4444"
          />
          <StatCard
            icon={Users}
            label="Инструкторов"
            value={new Set(MOCK_TRAININGS.map((t) => t.instructor)).size}
            color="#8B5CF6"
          />
        </div>
      );
    }
    if (activeTab === "instructions") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <StatCard
            icon={BookOpen}
            label="Всего инструкций"
            value={MOCK_INSTRUCTIONS.length}
            color="#0EA5E9"
          />
          <StatCard
            icon={CheckCircle}
            label="Действующие"
            value={activeInstructions}
            color="#22C55E"
          />
          <StatCard
            icon={FileText}
            label="Черновики"
            value={MOCK_INSTRUCTIONS.filter((i) => i.status === "draft").length}
            color="#737373"
          />
        </div>
      );
    }
    if (activeTab === "ppe") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <StatCard
            icon={HardHat}
            label="Всего выдач"
            value={MOCK_PPE_ISSUES.length}
            color="#D97706"
          />
          <StatCard
            icon={CheckCircle}
            label="Выдано"
            value={MOCK_PPE_ISSUES.filter((p) => p.status === "issued").length}
            color="#22C55E"
          />
          <StatCard
            icon={AlertCircle}
            label="Просрочено"
            value={expiredPPE}
            color="#EF4444"
          />
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard
          icon={ClipboardList}
          label="Всего проверок"
          value={MOCK_CHECKLISTS.length}
          color="#7C3AED"
        />
        <StatCard
          icon={CheckCircle}
          label="Завершены"
          value={completedChecklists}
          color="#22C55E"
        />
        <StatCard
          icon={Clock}
          label="Запланированы"
          value={MOCK_CHECKLISTS.filter((c) => c.status === "scheduled").length}
          color="#3B82F6"
        />
      </div>
    );
  };

  // ============================================
  // Render Tab Content
  // ============================================

  const renderTabContent = () => {
    switch (activeTab) {
      case "incidents":
        return renderIncidents();
      case "instructions":
        return renderInstructions();
      case "trainings":
        return renderTrainings();
      case "ppe":
        return renderPPE();
      case "checklists":
        return renderChecklists();
      default:
        return null;
    }
  };

  // ============================================
  // Incidents
  // ============================================

  function renderIncidents() {
    return (
      <div className="space-y-4">
        {filteredIncidents.map((incident) => (
          <div
            key={incident.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(20,8,8,0.6)",
              borderColor: `${SEVERITY_COLORS[incident.severity]}30`,
            }}
            onClick={() => {
              setSelectedItem(incident);
              setModalType("incident");
              setShowModal(true);
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{
                    background: `${SEVERITY_COLORS[incident.severity]}25`,
                  }}
                >
                  <AlertTriangle
                    className="w-5 h-5"
                    style={{ color: SEVERITY_COLORS[incident.severity] }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="text-xs font-mono"
                      style={{ color: SEVERITY_COLORS[incident.severity] }}
                    >
                      {incident.id}
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: `${STATUS_COLORS[incident.status]}20`,
                        color: STATUS_COLORS[incident.status],
                      }}
                    >
                      {STATUS_LABELS[incident.status]}
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: `${SEVERITY_COLORS[incident.severity]}20`,
                        color: SEVERITY_COLORS[incident.severity],
                      }}
                    >
                      {SEVERITY_LABELS[incident.severity]}
                    </span>
                  </div>
                  <h4 className="text-white font-semibold text-sm mb-1">
                    {incident.title}
                  </h4>
                  <p className="text-neutral-500 text-xs line-clamp-2">
                    {incident.description}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-neutral-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {incident.reportedDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {incident.location}
                    </span>
                    {incident.photos && (
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {incident.photos} фото
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredIncidents.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <ShieldCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Происшествий не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // Instructions
  // ============================================

  function renderInstructions() {
    return (
      <div className="space-y-4">
        {filteredInstructions.map((instruction) => (
          <div
            key={instruction.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(20,8,8,0.6)",
              borderColor: "rgba(220,38,38,0.15)",
            }}
            onClick={() => {
              setSelectedItem(instruction);
              setModalType("instruction");
              setShowModal(true);
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-neutral-400">
                    {instruction.code}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: `${STATUS_COLORS[instruction.status]}20`,
                      color: STATUS_COLORS[instruction.status],
                    }}
                  >
                    {STATUS_LABELS[instruction.status]}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400">
                    {INSTRUCTION_CATEGORY_LABELS[instruction.category]}
                  </span>
                </div>
                <h4 className="text-white font-semibold text-sm mb-2">
                  {instruction.title}
                </h4>
                <div className="flex items-center gap-4 text-xs text-neutral-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Обновлена: {instruction.lastUpdated}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Пересмотр: {instruction.reviewDate}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {instruction.applicableRoles.map((role) => (
                    <span
                      key={role}
                      className="text-xs px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredInstructions.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Инструкций не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // Trainings
  // ============================================

  function renderTrainings() {
    return (
      <div className="space-y-4">
        {filteredTrainings.map((training) => (
          <div
            key={training.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(20,8,8,0.6)",
              borderColor: `${STATUS_COLORS[training.result]}30`,
            }}
            onClick={() => {
              setSelectedItem(training);
              setModalType("training");
              setShowModal(true);
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-neutral-400">
                    {training.id}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: `${STATUS_COLORS[training.result]}20`,
                      color: STATUS_COLORS[training.result],
                    }}
                  >
                    {STATUS_LABELS[training.result]}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400">
                    {TRAINING_TYPE_LABELS[training.trainingType]}
                  </span>
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {training.employeeName}
                </h4>
                <p className="text-neutral-500 text-xs mb-2">
                  {training.employeePosition}
                </p>
                <div className="flex items-center gap-4 text-xs text-neutral-500">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    {training.topic}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {training.dateCompleted}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {training.hours} ч.
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredTrainings.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <Award className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Записей об обучении не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // PPE
  // ============================================

  function renderPPE() {
    return (
      <div className="space-y-4">
        {filteredPPE.map((ppe) => (
          <div
            key={ppe.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(20,8,8,0.6)",
              borderColor: `${STATUS_COLORS[ppe.status]}30`,
            }}
            onClick={() => {
              setSelectedItem(ppe);
              setModalType("ppe");
              setShowModal(true);
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-neutral-400">
                    {ppe.id}
                  </span>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      background: `${STATUS_COLORS[ppe.status]}20`,
                      color: STATUS_COLORS[ppe.status],
                    }}
                  >
                    {STATUS_LABELS[ppe.status]}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400">
                    {PPE_TYPE_LABELS[ppe.ppeType]} ×{ppe.quantity}
                  </span>
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {ppe.employeeName}
                </h4>
                <p className="text-neutral-500 text-xs mb-2">
                  {ppe.employeeDepartment}
                </p>
                <div className="flex items-center gap-4 text-xs text-neutral-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Выдан: {ppe.issueDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Годен до: {ppe.expiryDate}
                  </span>
                </div>
                {ppe.notes && (
                  <p className="text-amber-400 text-xs mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {ppe.notes}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
        {filteredPPE.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <HardHat className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Записей о выдаче СИЗ не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // Checklists
  // ============================================

  function renderChecklists() {
    return (
      <div className="space-y-4">
        {filteredChecklists.map((checklist) => {
          const passRate =
            checklist.totalItems > 0
              ? Math.round((checklist.passedItems / checklist.totalItems) * 100)
              : 0;

          return (
            <div
              key={checklist.id}
              className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
              style={{
                background: "rgba(20,8,8,0.6)",
                borderColor: `${STATUS_COLORS[checklist.status]}30`,
              }}
              onClick={() => {
                setSelectedItem(checklist);
                setModalType("checklist");
                setShowModal(true);
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-neutral-400">
                      {checklist.id}
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: `${STATUS_COLORS[checklist.status]}20`,
                        color: STATUS_COLORS[checklist.status],
                      }}
                    >
                      {STATUS_LABELS[checklist.status]}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        checklist.priority === "high"
                          ? "bg-red-500/10 text-red-400"
                          : checklist.priority === "medium"
                            ? "bg-amber-500/10 text-amber-400"
                            : "bg-green-500/10 text-green-400"
                      }`}
                    >
                      {checklist.priority === "high"
                        ? "Высокий"
                        : checklist.priority === "medium"
                          ? "Средний"
                          : "Низкий"}{" "}
                      приоритет
                    </span>
                  </div>
                  <h4 className="text-white font-semibold text-sm mb-1">
                    {checklist.title}
                  </h4>
                  <p className="text-neutral-500 text-xs mb-3">
                    {checklist.location}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-neutral-500 mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {checklist.inspectionDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {checklist.inspector}
                    </span>
                  </div>
                  {checklist.status === "completed" && (
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-neutral-400">
                          Пройдено: {checklist.passedItems}/
                          {checklist.totalItems}
                        </span>
                        <span
                          style={{
                            color:
                              passRate >= 90
                                ? "#22C55E"
                                : passRate >= 70
                                  ? "#F59E0B"
                                  : "#EF4444",
                          }}
                        >
                          {passRate}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-neutral-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${passRate}%`,
                            background: `linear-gradient(90deg, ${passRate >= 90 ? "#22C55E" : passRate >= 70 ? "#F59E0B" : "#EF4444"}`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {filteredChecklists.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Проверок не найдено</p>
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

    if (modalType === "incident") {
      const incident = selectedItem as SafetyIncident;
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${SEVERITY_COLORS[incident.severity]}20`,
                color: SEVERITY_COLORS[incident.severity],
              }}
            >
              {SEVERITY_LABELS[incident.severity]}
            </span>
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${STATUS_COLORS[incident.status]}20`,
                color: STATUS_COLORS[incident.status],
              }}
            >
              {STATUS_LABELS[incident.status]}
            </span>
          </div>
          <p className="text-neutral-400 text-sm">{incident.description}</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Тип:</span>
              <p className="text-white">
                {INCIDENT_TYPE_LABELS[incident.type]}
              </p>
            </div>
            <div>
              <span className="text-neutral-500">Место:</span>
              <p className="text-white">{incident.location}</p>
            </div>
            <div>
              <span className="text-neutral-500">Сообщил:</span>
              <p className="text-white">{incident.reportedBy}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дата:</span>
              <p className="text-white">{incident.reportedDate}</p>
            </div>
            {incident.assignedTo && (
              <div>
                <span className="text-neutral-500">Назначен:</span>
                <p className="text-white">{incident.assignedTo}</p>
              </div>
            )}
            {incident.witnesses && (
              <div>
                <span className="text-neutral-500">Свидетели:</span>
                <p className="text-white">{incident.witnesses} чел.</p>
              </div>
            )}
          </div>
          {incident.photos && (
            <div>
              <span className="text-neutral-500 text-sm">Фотографии:</span>
              <div className="flex gap-2 mt-2">
                {Array.from({ length: incident.photos }).map((_, i) => (
                  <div
                    key={i}
                    className="w-16 h-16 rounded-lg bg-neutral-800 flex items-center justify-center text-neutral-600 text-xs"
                  >
                    Фото {i + 1}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (modalType === "instruction") {
      const instruction = selectedItem as SafetyInstruction;
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-neutral-400">
              {instruction.code}
            </span>
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${STATUS_COLORS[instruction.status]}20`,
                color: STATUS_COLORS[instruction.status],
              }}
            >
              {STATUS_LABELS[instruction.status]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Категория:</span>
              <p className="text-white">
                {INSTRUCTION_CATEGORY_LABELS[instruction.category]}
              </p>
            </div>
            <div>
              <span className="text-neutral-500">Последнее обновление:</span>
              <p className="text-white">{instruction.lastUpdated}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дата пересмотра:</span>
              <p className="text-white">{instruction.reviewDate}</p>
            </div>
          </div>
          <div>
            <span className="text-neutral-500 text-sm">Применимо к ролям:</span>
            <div className="flex flex-wrap gap-1 mt-2">
              {instruction.applicableRoles.map((role) => (
                <span
                  key={role}
                  className="text-xs px-2 py-1 rounded-full bg-neutral-800 text-neutral-300"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (modalType === "training") {
      const training = selectedItem as TrainingRecord;
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-neutral-400">
              {training.id}
            </span>
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${STATUS_COLORS[training.result]}20`,
                color: STATUS_COLORS[training.result],
              }}
            >
              {STATUS_LABELS[training.result]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Сотрудник:</span>
              <p className="text-white">{training.employeeName}</p>
            </div>
            <div>
              <span className="text-neutral-500">Должность:</span>
              <p className="text-white">{training.employeePosition}</p>
            </div>
            <div>
              <span className="text-neutral-500">Тип обучения:</span>
              <p className="text-white">
                {TRAINING_TYPE_LABELS[training.trainingType]}
              </p>
            </div>
            <div>
              <span className="text-neutral-500">Тема:</span>
              <p className="text-white">{training.topic}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дата сдачи:</span>
              <p className="text-white">{training.dateCompleted}</p>
            </div>
            <div>
              <span className="text-neutral-500">Следующий пересмотр:</span>
              <p className="text-white">{training.nextReviewDate}</p>
            </div>
            <div>
              <span className="text-neutral-500">Инструктор:</span>
              <p className="text-white">{training.instructor}</p>
            </div>
            <div>
              <span className="text-neutral-500">Часов:</span>
              <p className="text-white">{training.hours}</p>
            </div>
          </div>
        </div>
      );
    }

    if (modalType === "ppe") {
      const ppe = selectedItem as PPEIssue;
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-neutral-400">{ppe.id}</span>
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${STATUS_COLORS[ppe.status]}20`,
                color: STATUS_COLORS[ppe.status],
              }}
            >
              {STATUS_LABELS[ppe.status]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Сотрудник:</span>
              <p className="text-white">{ppe.employeeName}</p>
            </div>
            <div>
              <span className="text-neutral-500">Отдел:</span>
              <p className="text-white">{ppe.employeeDepartment}</p>
            </div>
            <div>
              <span className="text-neutral-500">Тип СИЗ:</span>
              <p className="text-white">{PPE_TYPE_LABELS[ppe.ppeType]}</p>
            </div>
            <div>
              <span className="text-neutral-500">Количество:</span>
              <p className="text-white">{ppe.quantity}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дата выдачи:</span>
              <p className="text-white">{ppe.issueDate}</p>
            </div>
            <div>
              <span className="text-neutral-500">Годен до:</span>
              <p className="text-white">{ppe.expiryDate}</p>
            </div>
          </div>
          {ppe.notes && (
            <div>
              <span className="text-neutral-500 text-sm">Заметки:</span>
              <p className="text-amber-400 text-sm mt-1">{ppe.notes}</p>
            </div>
          )}
        </div>
      );
    }

    if (modalType === "checklist") {
      const checklist = selectedItem as SafetyChecklist;
      const passRate =
        checklist.totalItems > 0
          ? Math.round((checklist.passedItems / checklist.totalItems) * 100)
          : 0;
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-neutral-400">
              {checklist.id}
            </span>
            <span
              className="text-xs px-2 py-1 rounded-full"
              style={{
                background: `${STATUS_COLORS[checklist.status]}20`,
                color: STATUS_COLORS[checklist.status],
              }}
            >
              {STATUS_LABELS[checklist.status]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Место:</span>
              <p className="text-white">{checklist.location}</p>
            </div>
            <div>
              <span className="text-neutral-500">Инспектор:</span>
              <p className="text-white">{checklist.inspector}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дата проверки:</span>
              <p className="text-white">{checklist.inspectionDate}</p>
            </div>
            <div>
              <span className="text-neutral-500">Приоритет:</span>
              <p className="text-white">
                {checklist.priority === "high"
                  ? "Высокий"
                  : checklist.priority === "medium"
                    ? "Средний"
                    : "Низкий"}
              </p>
            </div>
          </div>
          {checklist.status === "completed" && (
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-neutral-400">Результат:</span>
                <span
                  style={{
                    color:
                      passRate >= 90
                        ? "#22C55E"
                        : passRate >= 70
                          ? "#F59E0B"
                          : "#EF4444",
                  }}
                >
                  {passRate}% ({checklist.passedItems}/{checklist.totalItems})
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-neutral-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${passRate}%`,
                    background: `linear-gradient(90deg, ${passRate >= 90 ? "#22C55E" : passRate >= 70 ? "#F59E0B" : "#EF4444"})`,
                  }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                <div className="p-2 rounded-lg bg-neutral-800/50">
                  <p className="text-xs text-neutral-500">Всего</p>
                  <p className="text-white font-semibold">
                    {checklist.totalItems}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-green-500/10">
                  <p className="text-xs text-green-400">Пройдено</p>
                  <p className="text-green-400 font-semibold">
                    {checklist.passedItems}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-red-500/10">
                  <p className="text-xs text-red-400">Не пройдено</p>
                  <p className="text-red-400 font-semibold">
                    {checklist.failedItems}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  const modalTitles: Record<string, string> = {
    incident: "Детали происшествия",
    instruction: "Инструкция по охране труда",
    training: "Запись об обучении",
    ppe: "Выдача СИЗ",
    checklist: "Проверка безопасности",
  };

  // ============================================
  // Main Render
  // ============================================

  return (
    <div className="min-h-screen relative overflow-hidden">
      <ParticleBackground />
      <WaterFlowBackground />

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
              "linear-gradient(135deg, rgba(15,5,5,0.97) 0%, rgba(25,10,10,0.95) 100%)",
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
                    <ShieldCheck
                      className="w-7 h-7"
                      style={{ color: "#DC2626" }}
                    />
                    {displayName}
                  </h1>
                  <p className="text-neutral-400 text-sm mt-1">
                    Управление охраной труда и безопасностью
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
                              background: "rgba(220,38,38,0.2)",
                              boxShadow: "0 2px 8px rgba(220,38,38,0.15)",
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
                              ? "rgba(220,38,38,0.3)"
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
                    className="pl-9 pr-4 py-2 text-sm rounded-xl border border-neutral-700 bg-neutral-900/50 text-white placeholder:text-neutral-600 focus:outline-none focus:border-red-500/50 w-48"
                  />
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 text-sm rounded-xl border border-neutral-700 bg-neutral-900/50 text-white focus:outline-none focus:border-red-500/50"
                >
                  <option value="all">Все статусы</option>
                  {activeTab === "incidents" && (
                    <>
                      <option value="open">Открыт</option>
                      <option value="investigating">Расследуется</option>
                      <option value="resolved">Решён</option>
                      <option value="closed">Закрыт</option>
                    </>
                  )}
                  {activeTab === "instructions" && (
                    <>
                      <option value="active">Действует</option>
                      <option value="draft">Черновик</option>
                      <option value="archived">Архив</option>
                    </>
                  )}
                  {activeTab === "trainings" && (
                    <>
                      <option value="passed">Сдан</option>
                      <option value="failed">Не сдан</option>
                      <option value="pending">Ожидание</option>
                    </>
                  )}
                  {activeTab === "ppe" && (
                    <>
                      <option value="issued">Выдан</option>
                      <option value="expired">Истёк</option>
                      <option value="overdue">Просрочен</option>
                    </>
                  )}
                  {activeTab === "checklists" && (
                    <>
                      <option value="scheduled">Запланирован</option>
                      <option value="in_progress">В процессе</option>
                      <option value="completed">Завершён</option>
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
