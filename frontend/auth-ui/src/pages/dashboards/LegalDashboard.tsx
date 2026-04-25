import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  User,
  Home,
  Scale,
  FileText,
  Users,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Eye,
  Plus,
  Search,
  Filter,
  Download,
  Edit,
  Trash2,
  BarChart3,
  TrendingUp,
  AlertCircle,
  BookOpen,
  Gavel,
  Shield,
  FileCheck,
  FolderOpen,
  Mail,
  Phone,
  Building2,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";
import { getRoleDisplayName } from "../../utils/roles";

// ============================================
// Types
// ============================================

interface LegalCase {
  id: string;
  title: string;
  description: string;
  caseType:
    | "civil"
    | "criminal"
    | "administrative"
    | "arbitration"
    | "labor"
    | "contract";
  status: "new" | "in_progress" | "pending" | "won" | "lost" | "settled";
  priority: "low" | "medium" | "high" | "critical";
  client: string;
  opposingParty: string;
  assignedLawyer: string;
  courtName?: string;
  hearingDate?: string;
  filingDate: string;
  deadline?: string;
  claimAmount?: string;
  documents: number;
  notes?: string;
}

interface Contract {
  id: string;
  title: string;
  contractType:
    | "service"
    | "supply"
    | "lease"
    | "employment"
    | "nda"
    | "partnership"
    | "construction";
  status: "draft" | "review" | "signed" | "expired" | "terminated";
  counterparty: string;
  signDate?: string;
  expiryDate: string;
  value?: string;
  responsiblePerson: string;
  autoRenewal: boolean;
  documents: number;
}

interface LegalDocument {
  id: string;
  title: string;
  docType:
    | "claim"
    | "contract"
    | "power_of_attorney"
    | "opinion"
    | "complaint"
    | "agreement"
    | "act";
  status: "draft" | "review" | "approved" | "sent" | "archived";
  author: string;
  createdDate: string;
  relatedCase?: string;
  pages: number;
}

interface ComplianceCheck {
  id: string;
  title: string;
  area:
    | "labor"
    | "tax"
    | "environmental"
    | "data_protection"
    | "fire_safety"
    | "licensing";
  status:
    | "scheduled"
    | "in_progress"
    | "completed"
    | "violations_found"
    | "overdue";
  inspector: string;
  checkDate: string;
  deadline: string;
  findings?: string;
  violations: number;
}

interface Consultation {
  id: string;
  requester: string;
  department: string;
  topic: string;
  consultationType: "oral" | "written";
  status: "pending" | "in_progress" | "completed" | "cancelled";
  assignedLawyer: string;
  requestDate: string;
  completionDate?: string;
  priority: "low" | "medium" | "high";
}

// ============================================
// Mock Data
// ============================================

const MOCK_CASES: LegalCase[] = [
  {
    id: "LC-001",
    title: "Взыскание задолженности по договору подряда",
    description:
      "Клиент выполнил работы по договору подряда, однако заказчик уклоняется от оплаты. Сумма задолженности составляет 2.5 млн рублей.",
    caseType: "arbitration",
    status: "in_progress",
    priority: "high",
    client: "ООО «СтройМонтаж»",
    opposingParty: "ООО «ИнвестГрупп»",
    assignedLawyer: "Петров А.В.",
    courtName: "Арбитражный суд г. Москвы",
    hearingDate: "2026-04-20 10:00",
    filingDate: "2026-03-15",
    deadline: "2026-06-15",
    claimAmount: "2 500 000 ₽",
    documents: 12,
  },
  {
    id: "LC-002",
    title: "Трудовой спор — незаконное увольнение",
    description:
      "Сотрудник оспаривает увольнение, заявляет о восстановлении на работе и компенсации морального вреда.",
    caseType: "labor",
    status: "pending",
    priority: "medium",
    client: "ООО «ТехноСервис»",
    opposingParty: "Сидоров И.К.",
    assignedLawyer: "Смирнова Е.К.",
    courtName: "Преображенский районный суд",
    hearingDate: "2026-04-18 14:30",
    filingDate: "2026-04-01",
    deadline: "2026-07-01",
    documents: 8,
  },
  {
    id: "LC-003",
    title: "Защита деловой репутации",
    description:
      "Клеветнические публикации в СМИ, наносящие ущерб репутации компании.",
    caseType: "civil",
    status: "new",
    priority: "critical",
    client: "АО «Промышленник»",
    opposingParty: "ООО «Медиа-Информ»",
    assignedLawyer: "Козлов Д.И.",
    courtName: "Мосгорсуд",
    filingDate: "2026-04-10",
    deadline: "2026-05-10",
    claimAmount: "5 000 000 ₽",
    documents: 5,
  },
  {
    id: "LC-004",
    title: "Спор о качестве поставленного товара",
    description:
      "Покупатель обнаружил существенные недостатки в поставленной партии оборудования.",
    caseType: "contract",
    status: "settled",
    priority: "medium",
    client: "ООО «ТоргСервис»",
    opposingParty: "ИП Иванов С.П.",
    assignedLawyer: "Петров А.В.",
    courtName: "Арбитражный суд МО",
    filingDate: "2026-02-20",
    deadline: "2026-04-20",
    claimAmount: "850 000 ₽",
    documents: 15,
    notes: "Достигнуто мировое соглашение — возврат товара и компенсация 70%",
  },
  {
    id: "LC-005",
    title: "Обжалование штрафа ГИБДД (юридическое лицо)",
    description:
      "Неправомерное наложение штрафа за нарушение правил парковки служебного транспорта.",
    caseType: "administrative",
    status: "won",
    priority: "low",
    client: "ООО «Логистик»",
    opposingParty: "У ГИБДД по г. Москве",
    assignedLawyer: "Новикова А.С.",
    courtName: "Замоскворецкий районный суд",
    hearingDate: "2026-04-05 11:00",
    filingDate: "2026-03-20",
    documents: 4,
  },
];

const MOCK_CONTRACTS: Contract[] = [
  {
    id: "CT-001",
    title: "Договор на юридическое обслуживание",
    contractType: "service",
    status: "signed",
    counterparty: "ООО «КонсалтПро»",
    signDate: "2026-01-01",
    expiryDate: "2026-12-31",
    value: "1 200 000 ₽/год",
    responsiblePerson: "Петров А.В.",
    autoRenewal: true,
    documents: 6,
  },
  {
    id: "CT-002",
    title: "Договор аренды офиса (корпус А, 3 этаж)",
    contractType: "lease",
    status: "signed",
    counterparty: "АО «Бизнес-Центр»",
    signDate: "2025-06-01",
    expiryDate: "2026-06-01",
    value: "3 600 000 ₽/год",
    responsiblePerson: "Смирнова Е.К.",
    autoRenewal: false,
    documents: 8,
  },
  {
    id: "CT-003",
    title: "Соглашение о конфиденциальности (NDA)",
    contractType: "nda",
    status: "review",
    counterparty: "ООО «ТехноПартнёр»",
    expiryDate: "2027-04-30",
    responsiblePerson: "Козлов Д.И.",
    autoRenewal: false,
    documents: 3,
  },
  {
    id: "CT-004",
    title: "Договор поставки строительных материалов",
    contractType: "supply",
    status: "draft",
    counterparty: "ООО «СтройСнаб»",
    expiryDate: "2026-12-31",
    value: "15 000 000 ₽",
    responsiblePerson: "Петров А.В.",
    autoRenewal: true,
    documents: 2,
  },
  {
    id: "CT-005",
    title: "Трудовой договор (новый сотрудник)",
    contractType: "employment",
    status: "signed",
    counterparty: "Морозов В.Н.",
    signDate: "2026-04-10",
    expiryDate: "2027-04-10",
    responsiblePerson: "Новикова А.С.",
    autoRenewal: false,
    documents: 4,
  },
];

const MOCK_DOCUMENTS: LegalDocument[] = [
  {
    id: "LD-001",
    title: "Исковое заявление — взыскание задолженности",
    docType: "claim",
    status: "sent",
    author: "Петров А.В.",
    createdDate: "2026-03-15",
    relatedCase: "LC-001",
    pages: 18,
  },
  {
    id: "LD-002",
    title: "Правовое заключение по трудовому спору",
    docType: "opinion",
    status: "approved",
    author: "Смирнова Е.К.",
    createdDate: "2026-04-02",
    relatedCase: "LC-002",
    pages: 12,
  },
  {
    id: "LD-003",
    title: "Доверенность на представление интересов",
    docType: "power_of_attorney",
    status: "approved",
    author: "Козлов Д.И.",
    createdDate: "2026-04-10",
    pages: 3,
  },
  {
    id: "LD-004",
    title: "Проект договора поставки — СтройСнаб",
    docType: "contract",
    status: "draft",
    author: "Петров А.В.",
    createdDate: "2026-04-11",
    relatedCase: "CT-004",
    pages: 24,
  },
  {
    id: "LD-005",
    title: "Жалоба на постановление по делу об АП",
    docType: "complaint",
    status: "sent",
    author: "Новикова А.С.",
    createdDate: "2026-03-20",
    relatedCase: "LC-005",
    pages: 6,
  },
];

const MOCK_COMPLIANCE: ComplianceCheck[] = [
  {
    id: "CC-001",
    title: "Проверка соблюдения трудового законодательства",
    area: "labor",
    status: "completed",
    inspector: "Смирнова Е.К.",
    checkDate: "2026-04-05",
    deadline: "2026-04-15",
    findings: "Выявлены незначительные нарушения в оформлении доп. соглашений",
    violations: 2,
  },
  {
    id: "CC-002",
    title: "Проверка налоговой документации",
    area: "tax",
    status: "in_progress",
    inspector: "Петров А.В.",
    checkDate: "2026-04-12",
    deadline: "2026-04-30",
    violations: 0,
  },
  {
    id: "CC-003",
    title: "Проверка защиты персональных данных",
    area: "data_protection",
    status: "scheduled",
    inspector: "Козлов Д.И.",
    checkDate: "2026-04-20",
    deadline: "2026-05-10",
    violations: 0,
  },
  {
    id: "CC-004",
    title: "Проверка экологической документации",
    area: "environmental",
    status: "violations_found",
    inspector: "Новикова А.С.",
    checkDate: "2026-03-25",
    deadline: "2026-04-10",
    findings: "Отсутствуют паспорта отходов на 2 объектах",
    violations: 3,
  },
];

const MOCK_CONSULTATIONS: Consultation[] = [
  {
    id: "CONS-001",
    requester: "Иванов С.П.",
    department: "Отдел закупок",
    topic: "Правомерность одностороннего отказа от договора",
    consultationType: "written",
    status: "completed",
    assignedLawyer: "Петров А.В.",
    requestDate: "2026-04-08",
    completionDate: "2026-04-10",
    priority: "high",
  },
  {
    id: "CONS-002",
    requester: "Козлов Д.И.",
    department: "IT-отдел",
    topic: "Лицензирование программного обеспечения",
    consultationType: "oral",
    status: "pending",
    assignedLawyer: "Смирнова Е.К.",
    requestDate: "2026-04-11",
    priority: "medium",
  },
  {
    id: "CONS-003",
    requester: "Морозов В.Н.",
    department: "Строительный участок",
    topic: "Оформление допуска СРО",
    consultationType: "written",
    status: "in_progress",
    assignedLawyer: "Козлов Д.И.",
    requestDate: "2026-04-12",
    priority: "high",
  },
  {
    id: "CONS-004",
    requester: "Новикова А.С.",
    department: "HR-отдел",
    topic: "Порядок проведения аттестации рабочих мест",
    consultationType: "written",
    status: "completed",
    assignedLawyer: "Смирнова Е.К.",
    requestDate: "2026-04-05",
    completionDate: "2026-04-07",
    priority: "low",
  },
];

// ============================================
// Constants
// ============================================

const CASE_TYPE_LABELS: Record<string, string> = {
  civil: "Гражданское",
  criminal: "Уголовное",
  administrative: "Административное",
  arbitration: "Арбитраж",
  labor: "Трудовой спор",
  contract: "Договорной спор",
};

const CONTRACT_TYPE_LABELS: Record<string, string> = {
  service: "Услуги",
  supply: "Поставка",
  lease: "Аренда",
  employment: "Трудовой",
  nda: "NDA",
  partnership: "Партнёрство",
  construction: "Подряд",
};

const DOC_TYPE_LABELS: Record<string, string> = {
  claim: "Иск",
  contract: "Договор",
  power_of_attorney: "Доверенность",
  opinion: "Заключение",
  complaint: "Жалоба",
  agreement: "Соглашение",
  act: "Акт",
};

const COMPLIANCE_AREA_LABELS: Record<string, string> = {
  labor: "Трудовое право",
  tax: "Налоги",
  environmental: "Экология",
  data_protection: "Перс. данные",
  fire_safety: "Пожарная безопасность",
  licensing: "Лицензирование",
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
  new: "#3B82F6",
  in_progress: "#F59E0B",
  pending: "#8B5CF6",
  won: "#22C55E",
  lost: "#EF4444",
  settled: "#0EA5E9",
  draft: "#737373",
  review: "#A855F7",
  signed: "#22C55E",
  expired: "#6B7280",
  terminated: "#DC2626",
  approved: "#22C55E",
  sent: "#3B82F6",
  archived: "#4B5563",
  scheduled: "#3B82F6",
  completed: "#22C55E",
  violations_found: "#EF4444",
  overdue: "#DC2626",
  cancelled: "#6B7280",
};

const STATUS_LABELS: Record<string, string> = {
  new: "Новое",
  in_progress: "В работе",
  pending: "Ожидание",
  won: "Выиграно",
  lost: "Проиграно",
  settled: "Урегулировано",
  draft: "Черновик",
  review: "На проверке",
  signed: "Подписан",
  expired: "Истёк",
  terminated: "Расторгнут",
  approved: "Утверждён",
  sent: "Отправлен",
  archived: "Архив",
  scheduled: "Запланирован",
  completed: "Завершён",
  violations_found: "Нарушения",
  overdue: "Просрочен",
  cancelled: "Отменён",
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
          "linear-gradient(135deg, rgba(10,10,30,0.9) 0%, rgba(15,15,40,0.85) 100%)",
        borderColor: "rgba(30,64,175,0.2)",
      }}
    >
      <div
        className="px-5 py-4 border-b flex items-center gap-3"
        style={{ borderColor: "rgba(30,64,175,0.15)" }}
      >
        {Icon && (
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(30,64,175,0.2)" }}
          >
            <Icon className="w-4 h-4" style={{ color: "#3B82F6" }} />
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
          background: "linear-gradient(135deg, #0a0a1e 0%, #0f0f28 100%)",
          borderColor: "rgba(30,64,175,0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-6 py-4 border-b flex items-center justify-between sticky top-0 z-10"
          style={{
            background: "rgba(10,10,30,0.95)",
            borderColor: "rgba(30,64,175,0.2)",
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

export function LegalDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "cases" | "contracts" | "documents" | "compliance" | "consultations"
  >("cases");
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
  const totalCases = MOCK_CASES.length;
  const activeCases = MOCK_CASES.filter(
    (c) => c.status === "in_progress" || c.status === "pending",
  ).length;
  const wonCases = MOCK_CASES.filter((c) => c.status === "won").length;
  const criticalCases = MOCK_CASES.filter(
    (c) => c.priority === "critical",
  ).length;
  const totalContracts = MOCK_CONTRACTS.length;
  const signedContracts = MOCK_CONTRACTS.filter(
    (c) => c.status === "signed",
  ).length;
  const expiringContracts = MOCK_CONTRACTS.filter(
    (c) => c.status === "signed" && c.expiryDate <= "2026-06-30",
  ).length;
  const totalDocuments = MOCK_DOCUMENTS.length;
  const draftDocuments = MOCK_DOCUMENTS.filter(
    (d) => d.status === "draft",
  ).length;
  const totalConsultations = MOCK_CONSULTATIONS.length;
  const pendingConsultations = MOCK_CONSULTATIONS.filter(
    (c) => c.status === "pending",
  ).length;
  const completedConsultations = MOCK_CONSULTATIONS.filter(
    (c) => c.status === "completed",
  ).length;
  const complianceViolations = MOCK_COMPLIANCE.reduce(
    (sum, c) => sum + c.violations,
    0,
  );

  // Filtered data
  const filteredCases = MOCK_CASES.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.client.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const filteredContracts = MOCK_CONTRACTS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.counterparty.toLowerCase().includes(searchQuery.toLowerCase());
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

  const filteredCompliance = MOCK_COMPLIANCE.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const filteredConsultations = MOCK_CONSULTATIONS.filter((item) => {
    const matchSearch =
      searchQuery === "" ||
      item.requester.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.topic.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || item.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const displayName = getRoleDisplayName("Юридический отдел");

  // ============================================
  // Tabs
  // ============================================

  const tabs = [
    { id: "cases" as const, label: "Дела", icon: Gavel, count: totalCases },
    {
      id: "contracts" as const,
      label: "Договоры",
      icon: FileCheck,
      count: totalContracts,
    },
    {
      id: "documents" as const,
      label: "Документы",
      icon: FileText,
      count: totalDocuments,
    },
    {
      id: "compliance" as const,
      label: "Комплаенс",
      icon: Shield,
      count: MOCK_COMPLIANCE.length,
    },
    {
      id: "consultations" as const,
      label: "Консультации",
      icon: Users,
      count: totalConsultations,
    },
  ];

  // ============================================
  // Render Stats Row
  // ============================================

  const renderStatsRow = () => {
    if (activeTab === "cases") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={Gavel}
            label="Всего дел"
            value={totalCases}
            color="#1D4ED8"
          />
          <StatCard
            icon={Clock}
            label="В работе"
            value={activeCases}
            color="#F59E0B"
          />
          <StatCard
            icon={CheckCircle}
            label="Выиграно"
            value={wonCases}
            color="#22C55E"
          />
          <StatCard
            icon={AlertCircle}
            label="Критические"
            value={criticalCases}
            color="#EF4444"
          />
        </div>
      );
    }
    if (activeTab === "contracts") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <StatCard
            icon={FileCheck}
            label="Всего договоров"
            value={totalContracts}
            color="#059669"
          />
          <StatCard
            icon={CheckCircle}
            label="Действующие"
            value={signedContracts}
            color="#22C55E"
          />
          <StatCard
            icon={AlertTriangle}
            label="Истекают (6 мес)"
            value={expiringContracts}
            color="#F59E0B"
          />
        </div>
      );
    }
    if (activeTab === "documents") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <StatCard
            icon={FileText}
            label="Всего документов"
            value={totalDocuments}
            color="#7C3AED"
          />
          <StatCard
            icon={Edit}
            label="Черновики"
            value={draftDocuments}
            color="#737373"
          />
          <StatCard
            icon={CheckCircle}
            label="Утверждено"
            value={MOCK_DOCUMENTS.filter((d) => d.status === "approved").length}
            color="#22C55E"
          />
        </div>
      );
    }
    if (activeTab === "compliance") {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <StatCard
            icon={Shield}
            label="Всего проверок"
            value={MOCK_COMPLIANCE.length}
            color="#0EA5E9"
          />
          <StatCard
            icon={AlertTriangle}
            label="Нарушения"
            value={complianceViolations}
            color="#EF4444"
          />
          <StatCard
            icon={CheckCircle}
            label="Завершены"
            value={
              MOCK_COMPLIANCE.filter((c) => c.status === "completed").length
            }
            color="#22C55E"
          />
        </div>
      );
    }
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={Users}
          label="Всего запросов"
          value={totalConsultations}
          color="#8B5CF6"
        />
        <StatCard
          icon={Clock}
          label="Ожидают"
          value={pendingConsultations}
          color="#F59E0B"
        />
        <StatCard
          icon={CheckCircle}
          label="Завершены"
          value={completedConsultations}
          color="#22C55E"
        />
        <StatCard
          icon={TrendingUp}
          label="В работе"
          value={
            MOCK_CONSULTATIONS.filter((c) => c.status === "in_progress").length
          }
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
      case "cases":
        return renderCases();
      case "contracts":
        return renderContracts();
      case "documents":
        return renderDocuments();
      case "compliance":
        return renderCompliance();
      case "consultations":
        return renderConsultations();
      default:
        return null;
    }
  };

  // ============================================
  // Cases
  // ============================================

  function renderCases() {
    return (
      <div className="space-y-4">
        {filteredCases.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(8,8,20,0.6)",
              borderColor: `${PRIORITY_COLORS[item.priority]}30`,
            }}
            onClick={() => {
              setSelectedItem(item);
              setModalType("case");
              setShowModal(true);
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${PRIORITY_COLORS[item.priority]}25` }}
              >
                <Gavel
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
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400">
                    {CASE_TYPE_LABELS[item.caseType]}
                  </span>
                  {item.claimAmount && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400">
                      {item.claimAmount}
                    </span>
                  )}
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {item.title}
                </h4>
                <p className="text-neutral-500 text-xs line-clamp-2 mb-2">
                  {item.description}
                </p>
                <div className="flex items-center gap-4 text-xs text-neutral-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    {item.client}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {item.opposingParty}
                  </span>
                  {item.hearingDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Заседание: {item.hearingDate}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    {item.documents} док.
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredCases.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <Gavel className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Дел не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // Contracts
  // ============================================

  function renderContracts() {
    return (
      <div className="space-y-4">
        {filteredContracts.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(8,8,20,0.6)",
              borderColor: `${STATUS_COLORS[item.status]}30`,
            }}
            onClick={() => {
              setSelectedItem(item);
              setModalType("contract");
              setShowModal(true);
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${STATUS_COLORS[item.status]}25` }}
              >
                <FileCheck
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
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
                    {CONTRACT_TYPE_LABELS[item.contractType]}
                  </span>
                  {item.autoRenewal && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400">
                      Автопролонгация
                    </span>
                  )}
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {item.title}
                </h4>
                <div className="flex items-center gap-4 text-xs text-neutral-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    {item.counterparty}
                  </span>
                  {item.value && (
                    <span className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {item.value}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    До: {item.expiryDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    {item.documents} док.
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredContracts.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <FileCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Договоров не найдено</p>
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
              background: "rgba(8,8,20,0.6)",
              borderColor: `${STATUS_COLORS[item.status]}30`,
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
                  <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400">
                    {DOC_TYPE_LABELS[item.docType]}
                  </span>
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {item.title}
                </h4>
                <div className="flex items-center gap-4 text-xs text-neutral-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {item.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {item.createdDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <FolderOpen className="w-3 h-3" />
                    {item.pages} стр.
                  </span>
                  {item.relatedCase && (
                    <span className="flex items-center gap-1">
                      <Gavel className="w-3 h-3" />
                      {item.relatedCase}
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
  // Compliance
  // ============================================

  function renderCompliance() {
    return (
      <div className="space-y-4">
        {filteredCompliance.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(8,8,20,0.6)",
              borderColor: `${STATUS_COLORS[item.status]}30`,
            }}
            onClick={() => {
              setSelectedItem(item);
              setModalType("compliance");
              setShowModal(true);
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${STATUS_COLORS[item.status]}25` }}
              >
                <Shield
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
                  <span className="text-xs px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400">
                    {COMPLIANCE_AREA_LABELS[item.area]}
                  </span>
                  {item.violations > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-400">
                      {item.violations} наруш.
                    </span>
                  )}
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {item.title}
                </h4>
                <div className="flex items-center gap-4 text-xs text-neutral-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {item.inspector}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Проверка: {item.checkDate}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Дедлайн: {item.deadline}
                  </span>
                </div>
                {item.findings && (
                  <p className="text-amber-400 text-xs mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {item.findings}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
        {filteredCompliance.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <Shield className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Проверок не найдено</p>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // Consultations
  // ============================================

  function renderConsultations() {
    return (
      <div className="space-y-4">
        {filteredConsultations.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border p-5 cursor-pointer hover:shadow-lg transition-all"
            style={{
              background: "rgba(8,8,20,0.6)",
              borderColor: `${PRIORITY_COLORS[item.priority]}30`,
            }}
            onClick={() => {
              setSelectedItem(item);
              setModalType("consultation");
              setShowModal(true);
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${STATUS_COLORS[item.status]}25` }}
              >
                <Users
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
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400">
                    {item.consultationType === "written"
                      ? "Письменная"
                      : "Устная"}
                  </span>
                </div>
                <h4 className="text-white font-semibold text-sm mb-1">
                  {item.topic}
                </h4>
                <div className="flex items-center gap-4 text-xs text-neutral-500 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {item.requester}
                  </span>
                  <span className="flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    {item.department}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {item.requestDate}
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
        {filteredConsultations.length === 0 && (
          <div className="text-center py-12 text-neutral-500">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Консультаций не найдено</p>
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

    if (modalType === "case") {
      const item = selectedItem as LegalCase;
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
            <span className="text-xs px-2 py-1 rounded-full bg-blue-500/10 text-blue-400">
              {CASE_TYPE_LABELS[item.caseType]}
            </span>
          </div>
          <p className="text-neutral-400 text-sm">{item.description}</p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Клиент:</span>
              <p className="text-white">{item.client}</p>
            </div>
            <div>
              <span className="text-neutral-500">Противная сторона:</span>
              <p className="text-white">{item.opposingParty}</p>
            </div>
            <div>
              <span className="text-neutral-500">Юрист:</span>
              <p className="text-white">{item.assignedLawyer}</p>
            </div>
            {item.courtName && (
              <div>
                <span className="text-neutral-500">Суд:</span>
                <p className="text-white">{item.courtName}</p>
              </div>
            )}
            {item.hearingDate && (
              <div>
                <span className="text-neutral-500">Заседание:</span>
                <p className="text-white">{item.hearingDate}</p>
              </div>
            )}
            <div>
              <span className="text-neutral-500">Дата подачи:</span>
              <p className="text-white">{item.filingDate}</p>
            </div>
            {item.deadline && (
              <div>
                <span className="text-neutral-500">Срок:</span>
                <p className="text-white">{item.deadline}</p>
              </div>
            )}
            {item.claimAmount && (
              <div>
                <span className="text-neutral-500">Сумма иска:</span>
                <p className="text-green-400 font-semibold">
                  {item.claimAmount}
                </p>
              </div>
            )}
          </div>
          <div>
            <span className="text-neutral-500 text-sm">Документы:</span>
            <span className="text-white text-sm ml-2">{item.documents}</span>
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

    if (modalType === "contract") {
      const item = selectedItem as Contract;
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
            <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400">
              {CONTRACT_TYPE_LABELS[item.contractType]}
            </span>
            {item.autoRenewal && (
              <span className="text-xs px-2 py-1 rounded-full bg-cyan-500/10 text-cyan-400">
                Автопролонгация
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Контрагент:</span>
              <p className="text-white">{item.counterparty}</p>
            </div>
            <div>
              <span className="text-neutral-500">Ответственный:</span>
              <p className="text-white">{item.responsiblePerson}</p>
            </div>
            {item.signDate && (
              <div>
                <span className="text-neutral-500">Дата подписания:</span>
                <p className="text-white">{item.signDate}</p>
              </div>
            )}
            <div>
              <span className="text-neutral-500">Действует до:</span>
              <p className="text-white">{item.expiryDate}</p>
            </div>
            {item.value && (
              <div>
                <span className="text-neutral-500">Сумма:</span>
                <p className="text-green-400 font-semibold">{item.value}</p>
              </div>
            )}
            <div>
              <span className="text-neutral-500">Документы:</span>
              <p className="text-white">{item.documents}</p>
            </div>
          </div>
        </div>
      );
    }

    if (modalType === "document") {
      const item = selectedItem as LegalDocument;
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
            <span className="text-xs px-2 py-1 rounded-full bg-violet-500/10 text-violet-400">
              {DOC_TYPE_LABELS[item.docType]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Автор:</span>
              <p className="text-white">{item.author}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дата создания:</span>
              <p className="text-white">{item.createdDate}</p>
            </div>
            <div>
              <span className="text-neutral-500">Страниц:</span>
              <p className="text-white">{item.pages}</p>
            </div>
            {item.relatedCase && (
              <div>
                <span className="text-neutral-500">По делу:</span>
                <p className="text-white">{item.relatedCase}</p>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (modalType === "compliance") {
      const item = selectedItem as ComplianceCheck;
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
            <span className="text-xs px-2 py-1 rounded-full bg-sky-500/10 text-sky-400">
              {COMPLIANCE_AREA_LABELS[item.area]}
            </span>
            {item.violations > 0 && (
              <span className="text-xs px-2 py-1 rounded-full bg-red-500/10 text-red-400">
                {item.violations} нарушений
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Проверяющий:</span>
              <p className="text-white">{item.inspector}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дата проверки:</span>
              <p className="text-white">{item.checkDate}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дедлайн:</span>
              <p className="text-white">{item.deadline}</p>
            </div>
          </div>
          {item.findings && (
            <div>
              <span className="text-neutral-500 text-sm">Результат:</span>
              <p className="text-amber-400 text-sm mt-1">{item.findings}</p>
            </div>
          )}
        </div>
      );
    }

    if (modalType === "consultation") {
      const item = selectedItem as Consultation;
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
            <span className="text-xs px-2 py-1 rounded-full bg-purple-500/10 text-purple-400">
              {item.consultationType === "written" ? "Письменная" : "Устная"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-neutral-500">Заявитель:</span>
              <p className="text-white">{item.requester}</p>
            </div>
            <div>
              <span className="text-neutral-500">Отдел:</span>
              <p className="text-white">{item.department}</p>
            </div>
            <div>
              <span className="text-neutral-500">Юрист:</span>
              <p className="text-white">{item.assignedLawyer}</p>
            </div>
            <div>
              <span className="text-neutral-500">Дата запроса:</span>
              <p className="text-white">{item.requestDate}</p>
            </div>
            {item.completionDate && (
              <div>
                <span className="text-neutral-500">Дата завершения:</span>
                <p className="text-white">{item.completionDate}</p>
              </div>
            )}
          </div>
        </div>
      );
    }

    return null;
  };

  const modalTitles: Record<string, string> = {
    case: "Детали дела",
    contract: "Договор",
    document: "Юридический документ",
    compliance: "Проверка комплаенс",
    consultation: "Консультация",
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
              "linear-gradient(135deg, rgba(5,5,15,0.97) 0%, rgba(10,10,25,0.95) 100%)",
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
                    <Scale className="w-7 h-7" style={{ color: "#1D4ED8" }} />
                    {displayName}
                  </h1>
                  <p className="text-neutral-400 text-sm mt-1">
                    Правовое обеспечение и юридическая поддержка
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
                              background: "rgba(30,64,175,0.2)",
                              boxShadow: "0 2px 8px rgba(30,64,175,0.15)",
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
                              ? "rgba(30,64,175,0.3)"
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
                    className="pl-9 pr-4 py-2 text-sm rounded-xl border border-neutral-700 bg-neutral-900/50 text-white placeholder:text-neutral-600 focus:outline-none focus:border-blue-500/50 w-48"
                  />
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 text-sm rounded-xl border border-neutral-700 bg-neutral-900/50 text-white focus:outline-none focus:border-blue-500/50"
                >
                  <option value="all">Все статусы</option>
                  {activeTab === "cases" && (
                    <>
                      <option value="new">Новое</option>
                      <option value="in_progress">В работе</option>
                      <option value="pending">Ожидание</option>
                      <option value="won">Выиграно</option>
                      <option value="lost">Проиграно</option>
                      <option value="settled">Урегулировано</option>
                    </>
                  )}
                  {activeTab === "contracts" && (
                    <>
                      <option value="draft">Черновик</option>
                      <option value="review">На проверке</option>
                      <option value="signed">Подписан</option>
                      <option value="expired">Истёк</option>
                      <option value="terminated">Расторгнут</option>
                    </>
                  )}
                  {activeTab === "documents" && (
                    <>
                      <option value="draft">Черновик</option>
                      <option value="review">На проверке</option>
                      <option value="approved">Утверждён</option>
                      <option value="sent">Отправлен</option>
                      <option value="archived">Архив</option>
                    </>
                  )}
                  {activeTab === "compliance" && (
                    <>
                      <option value="scheduled">Запланирован</option>
                      <option value="in_progress">В процессе</option>
                      <option value="completed">Завершён</option>
                      <option value="violations_found">Нарушения</option>
                    </>
                  )}
                  {activeTab === "consultations" && (
                    <>
                      <option value="pending">Ожидает</option>
                      <option value="in_progress">В работе</option>
                      <option value="completed">Завершена</option>
                      <option value="cancelled">Отменён</option>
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
