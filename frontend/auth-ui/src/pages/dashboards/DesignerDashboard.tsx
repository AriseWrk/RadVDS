import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  User,
  Shield,
  Home,
  FolderOpen,
  Code,
  BookOpen,
  Archive,
  Wrench,
  FileText,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  Plus,
  ExternalLink,
  Download,
  Upload,
  Eye,
  Edit,
  FileCode,
  Scale,
  Building,
  Zap,
  Wifi,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";

// ==================== TYPES ====================

interface Project {
  id: string;
  name: string;
  description: string;
  status: "active" | "completed" | "archived" | "in_progress";
  progress: number;
  created: string;
  updated: string;
  deadline: string;
  type: string;
  client: string;
  files: number;
  cadFiles: string[];
}
interface AutoCADScript {
  id: string;
  name: string;
  description: string;
  category: string;
  version: string;
  updated: string;
  downloads: number;
  file: string;
  tags: string[];
}
interface Regulation {
  id: string;
  number: string;
  title: string;
  year: number;
  category: string;
  status: "active" | "updated" | "draft";
  file: string;
  pages: number;
  updated: string;
}
type DashboardView =
  | "main"
  | "projects"
  | "active"
  | "archive"
  | "scripts"
  | "regulations"
  | "project-detail";

interface StatusCfg {
  bg: string;
  text: string;
  label: string;
  icon: ReactNode;
}

// ==================== MOCK DATA ====================

const MOCK_PROJECTS: Project[] = [
  {
    id: "1",
    name: "Система видеонаблюдения БЦ «Горизонт»",
    description:
      "Проектирование системы видеонаблюдения на 128 камер с аналитикой",
    status: "active",
    progress: 65,
    created: "2026-01-15",
    updated: "2026-04-10",
    deadline: "2026-06-30",
    type: "Видеонаблюдение",
    client: "УК «Горизонт Менеджмент»",
    files: 24,
    cadFiles: ["plan_1.dwg", "plan_2.dwg", "schema.dwg", "spec.dwg"],
  },
  {
    id: "2",
    name: "СКУД офисный центр «Альфа»",
    description: "Система контроля доступа на базе BioTime с интеграцией в 1С",
    status: "in_progress",
    progress: 30,
    created: "2026-03-01",
    updated: "2026-04-11",
    deadline: "2026-08-15",
    type: "СКУД",
    client: "БЦ «Альфа»",
    files: 12,
    cadFiles: ["plan_1.dwg", "schema.dwg"],
  },
  {
    id: "3",
    name: "ОПС складской комплекс",
    description:
      "Охранно-пожарная сигнализация склада класса А площадью 5000м²",
    status: "active",
    progress: 80,
    created: "2025-11-20",
    updated: "2026-04-09",
    deadline: "2026-05-01",
    type: "ОПС",
    client: "ЛогистикПро",
    files: 36,
    cadFiles: [
      "plan_1.dwg",
      "plan_2.dwg",
      "plan_3.dwg",
      "schema.dwg",
      "cables.dwg",
    ],
  },
  {
    id: "4",
    name: "СКС жилой комплекс «Рассвет»",
    description: "Структурированная кабельная система ЖК на 450 квартир",
    status: "in_progress",
    progress: 15,
    created: "2026-03-25",
    updated: "2026-04-08",
    deadline: "2026-12-01",
    type: "СКС",
    client: "Застройщик «Рассвет»",
    files: 8,
    cadFiles: ["plan_1.dwg"],
  },
  {
    id: "5",
    name: "Умный дом коттеджный поселок",
    description: "Интеграция систем умного дома для 24 коттеджей",
    status: "completed",
    progress: 100,
    created: "2025-06-10",
    updated: "2026-02-28",
    deadline: "2026-03-01",
    type: "Умный дом",
    client: "КП «Лесная поляна»",
    files: 96,
    cadFiles: ["house1.dwg", "house2.dwg", "common.dwg", "network.dwg"],
  },
  {
    id: "6",
    name: "Диспетчеризация ТЦ «Мега»",
    description: "Система диспетчеризации инженерных систем торгового центра",
    status: "archived",
    progress: 100,
    created: "2025-01-15",
    updated: "2025-12-20",
    deadline: "2025-12-31",
    type: "Диспетчеризация",
    client: "ТЦ «Мега»",
    files: 48,
    cadFiles: ["plan_1.dwg", "plan_2.dwg", "schema.dwg"],
  },
];

const MOCK_SCRIPTS: AutoCADScript[] = [
  {
    id: "1",
    name: "Автоматическая трассировка кабелей",
    description: "Автоматическая прокладка кабельных трасс",
    category: "Кабельные системы",
    version: "2.3.1",
    updated: "2026-03-15",
    downloads: 342,
    file: "cable_route.lsp",
    tags: ["кабели", "трассировка"],
  },
  {
    id: "2",
    name: "Спецификация оборудования",
    description: "Генерация спецификации из чертежей в Excel",
    category: "Документация",
    version: "3.0.0",
    updated: "2026-04-01",
    downloads: 567,
    file: "bom_export.lsp",
    tags: ["спецификация", "excel"],
  },
  {
    id: "3",
    name: "Расчет зон покрытия камер",
    description: "Визуализация зон покрытия камер",
    category: "Видеонаблюдение",
    version: "1.5.2",
    updated: "2026-02-20",
    downloads: 234,
    file: "camera_zones.lsp",
    tags: ["видео", "камеры"],
  },
  {
    id: "4",
    name: "План эвакуации",
    description: "Генерация планов эвакуации",
    category: "Пожарная безопасность",
    version: "2.1.0",
    updated: "2026-03-28",
    downloads: 445,
    file: "evacuation_plan.lsp",
    tags: ["эвакуация"],
  },
  {
    id: "5",
    name: "Расчет сечения кабелей",
    description: "Калькулятор сечения кабелей",
    category: "Расчеты",
    version: "1.8.0",
    updated: "2026-04-05",
    downloads: 189,
    file: "cable_calc.lsp",
    tags: ["кабели", "расчет"],
  },
  {
    id: "6",
    name: "Условные обозначения СС",
    description: "Библиотека блоков для слаботочных систем по ГОСТ",
    category: "Библиотеки",
    version: "4.2.1",
    updated: "2026-04-10",
    downloads: 823,
    file: "ss_blocks.dwg",
    tags: ["блоки", "ГОСТ"],
  },
];

const MOCK_REGULATIONS: Regulation[] = [
  {
    id: "1",
    number: "СП 484.1311500.2020",
    title: "Системы противопожарной защиты. Системы пожарной сигнализации",
    year: 2020,
    category: "Пожарная безопасность",
    status: "active",
    file: "SP_484.pdf",
    pages: 86,
    updated: "2025-09-01",
  },
  {
    id: "2",
    number: "СП 486.1311500.2020",
    title: "Перечень зданий, подлежащих защите пожарной автоматикой",
    year: 2020,
    category: "Пожарная безопасность",
    status: "active",
    file: "SP_486.pdf",
    pages: 32,
    updated: "2025-09-01",
  },
  {
    id: "3",
    number: "ГОСТ Р 53325-2012",
    title: "Техника пожарная. Технические средства пожарной автоматики",
    year: 2012,
    category: "Стандарты",
    status: "updated",
    file: "GOST_53325.pdf",
    pages: 124,
    updated: "2025-06-15",
  },
  {
    id: "4",
    number: "СП 118.13330.2022",
    title: "Общественные здания и сооружения",
    year: 2022,
    category: "Строительство",
    status: "active",
    file: "SP_118.pdf",
    pages: 156,
    updated: "2025-12-01",
  },
  {
    id: "5",
    number: "ГОСТ 21.1101-2013",
    title: "Основные требования к проектной документации",
    year: 2013,
    category: "Документация",
    status: "active",
    file: "GOST_21.pdf",
    pages: 68,
    updated: "2024-03-20",
  },
  {
    id: "6",
    number: "СП 256.1325800.2016",
    title: "Электроустановки жилых и общественных зданий",
    year: 2016,
    category: "Электрика",
    status: "active",
    file: "SP_256.pdf",
    pages: 142,
    updated: "2025-07-10",
  },
];

// ==================== HELPER COMPONENTS ====================

const STATUS_CONFIG: Record<string, StatusCfg> = {
  active: {
    bg: "bg-green-500/20",
    text: "text-green-400",
    label: "Активный",
    icon: <CheckCircle className="w-3 h-3" />,
  },
  in_progress: {
    bg: "bg-blue-500/20",
    text: "text-blue-400",
    label: "В работе",
    icon: <Clock className="w-3 h-3" />,
  },
  completed: {
    bg: "bg-purple-500/20",
    text: "text-purple-400",
    label: "Завершен",
    icon: <CheckCircle className="w-3 h-3" />,
  },
  archived: {
    bg: "bg-neutral-500/20",
    text: "text-neutral-400",
    label: "Архив",
    icon: <Archive className="w-3 h-3" />,
  },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status];
  if (!cfg) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}
    >
      {cfg.icon}
      {cfg.label}
    </span>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
      <div
        className="h-full transition-all duration-500 rounded-full"
        style={{
          width: `${value}%`,
          background:
            value === 100
              ? "linear-gradient(90deg, #7F1D1D 0%, #B91C1C 100%)"
              : "linear-gradient(90deg, #1E3A5F 0%, #3B82F6 100%)",
        }}
      />
    </div>
  );
}

// ==================== MAIN COMPONENT ====================

export function DesignerDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentView, setCurrentView] = useState<DashboardView>("main");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = useCallback(async () => {
    await logout();
    navigate("/login");
  }, [logout, navigate]);

  const goTo = useCallback((v: DashboardView) => {
    console.log("[DESIGNER] Go to:", v);
    setCurrentView(v);
    setSelectedProject(null);
  }, []);

  const goBack = useCallback(() => {
    setCurrentView("main");
    setSelectedProject(null);
  }, []);

  const activeCount = MOCK_PROJECTS.filter(
    (p) => p.status === "active" || p.status === "in_progress",
  ).length;

  // ==================== RENDER: MAIN ====================
  const viewMain = (
    <>
      <div className="card p-8 mb-8 animate-slide-up">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-5">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%)",
              }}
            >
              <Wrench className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">
                Проектировщик слаботочных систем
              </h2>
              <p className="text-neutral-400">
                Рабочее пространство для проектирования инженерных систем
              </p>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <User className="w-4 h-4" />
                  <span>{user?.username}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <Shield className="w-4 h-4" />
                  <span>Проектировщик</span>
                </div>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold" style={{ color: "#B91C1C" }}>
              {activeCount}
            </div>
            <div className="text-sm text-neutral-500">активных проектов</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div
          onClick={() => goTo("projects")}
          className="card p-6 hover:border-red-900/50 transition-all duration-300 cursor-pointer animate-slide-up"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="flex items-start justify-between mb-4">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center"
              style={{ background: "rgba(127, 29, 29, 0.2)" }}
            >
              <FolderOpen className="w-7 h-7" style={{ color: "#B91C1C" }} />
            </div>
            <span className="text-2xl font-bold text-white">
              {MOCK_PROJECTS.length}
            </span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Мои проекты</h3>
          <p className="text-sm text-neutral-500">
            Все проекты, включая активные и завершенные
          </p>
        </div>

        <div
          onClick={() => goTo("active")}
          className="card p-6 hover:border-blue-900/50 transition-all duration-300 cursor-pointer animate-slide-up"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-blue-500/20">
              <Code className="w-7 h-7 text-blue-400" />
            </div>
            <span className="text-2xl font-bold text-white">{activeCount}</span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Проекты в разработке
          </h3>
          <p className="text-sm text-neutral-500">Активные проекты в работе</p>
        </div>

        <div
          onClick={() => goTo("archive")}
          className="card p-6 hover:border-neutral-700 transition-all duration-300 cursor-pointer animate-slide-up"
          style={{ animationDelay: "0.3s" }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-neutral-700/30">
              <Archive className="w-7 h-7 text-neutral-400" />
            </div>
            <span className="text-2xl font-bold text-white">
              {MOCK_PROJECTS.filter((p) => p.status === "archived").length}
            </span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Архив проектов
          </h3>
          <p className="text-sm text-neutral-500">Завершенные проекты</p>
        </div>

        <div
          onClick={() => goTo("scripts")}
          className="card p-6 hover:border-green-900/50 transition-all duration-300 cursor-pointer animate-slide-up"
          style={{ animationDelay: "0.4s" }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-green-500/20">
              <FileCode className="w-7 h-7 text-green-400" />
            </div>
            <span className="text-2xl font-bold text-white">
              {MOCK_SCRIPTS.length}
            </span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Скрипты AutoCAD
          </h3>
          <p className="text-sm text-neutral-500">Скрипты для автоматизации</p>
        </div>

        <div
          onClick={() => goTo("regulations")}
          className="card p-6 hover:border-yellow-900/50 transition-all duration-300 cursor-pointer animate-slide-up md:col-span-2 lg:col-span-1"
          style={{ animationDelay: "0.5s" }}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-yellow-500/20">
              <Scale className="w-7 h-7 text-yellow-400" />
            </div>
            <span className="text-2xl font-bold text-white">
              {MOCK_REGULATIONS.length}
            </span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Своды правил
          </h3>
          <p className="text-sm text-neutral-500">
            Актуальные СП и ГОСТ на 2026
          </p>
        </div>
      </div>

      <div className="card p-6 animate-slide-up">
        <h3 className="text-lg font-semibold text-white mb-4">
          Последние обновления
        </h3>
        <div className="space-y-4">
          {MOCK_PROJECTS.filter(
            (p) => p.status === "active" || p.status === "in_progress",
          )
            .slice(0, 3)
            .map((pr, i) => (
              <div
                key={pr.id}
                className="flex items-center justify-between py-3 border-b border-neutral-800 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{
                      background:
                        i === 0
                          ? "rgba(127,29,29,0.2)"
                          : "rgba(59,130,246,0.2)",
                    }}
                  >
                    <Building
                      className="w-5 h-5"
                      style={{ color: i === 0 ? "#B91C1C" : "#3B82F6" }}
                    />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{pr.name}</p>
                    <p className="text-xs text-neutral-500">
                      Обновлено {pr.updated}
                    </p>
                  </div>
                </div>
                <StatusBadge status={pr.status} />
              </div>
            ))}
        </div>
      </div>
    </>
  );

  // ==================== RENDER: PROJECTS ====================
  const viewProjects = (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={goBack}
            className="p-2 rounded-lg hover:bg-neutral-800/50"
          >
            <Home className="w-5 h-5 text-neutral-400" />
          </button>
          <h2 className="text-2xl font-bold text-white">Мои проекты</h2>
        </div>
        <button
          className="btn-primary flex items-center gap-2"
          style={{
            background: "linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%)",
          }}
        >
          <Plus className="w-4 h-4" />
          Новый проект
        </button>
      </div>
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
        <input
          type="text"
          placeholder="Поиск..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-neutral-900/50 border border-neutral-800 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:border-red-900/50"
        />
      </div>
      <div className="grid gap-4">
        {MOCK_PROJECTS.filter((p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()),
        ).map((pr, i) => (
          <div
            key={pr.id}
            className="card p-6 hover:border-red-900/30 transition-all cursor-pointer animate-slide-up"
            style={{ animationDelay: `${i * 0.05}s` }}
            onClick={() => {
              setSelectedProject(pr);
              setCurrentView("project-detail");
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-white">
                    {pr.name}
                  </h3>
                  <StatusBadge status={pr.status} />
                </div>
                <p className="text-sm text-neutral-400 mb-3">
                  {pr.description}
                </p>
                <div className="flex flex-wrap gap-4 text-sm text-neutral-500">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {pr.created}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {pr.deadline}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-4 h-4" />
                    {pr.files} файлов
                  </span>
                </div>
              </div>
              <div className="text-right ml-4">
                <div
                  className="text-3xl font-bold mb-1"
                  style={{ color: "#B91C1C" }}
                >
                  {pr.progress}%
                </div>
                <div className="text-xs text-neutral-500">прогресс</div>
              </div>
            </div>
            <ProgressBar value={pr.progress} />
            <div className="flex items-center justify-between mt-3 text-xs text-neutral-600">
              <span>{pr.type}</span>
              <span>{pr.client}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // ==================== RENDER: ACTIVE ====================
  const viewActive = (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={goBack}
            className="p-2 rounded-lg hover:bg-neutral-800/50"
          >
            <Home className="w-5 h-5 text-neutral-400" />
          </button>
          <h2 className="text-2xl font-bold text-white">
            Проекты в разработке
          </h2>
        </div>
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <AlertCircle className="w-4 h-4" />
          <span>{activeCount} активных</span>
        </div>
      </div>
      <div className="grid gap-6">
        {MOCK_PROJECTS.filter(
          (p) => p.status === "active" || p.status === "in_progress",
        ).map((pr, i) => (
          <div
            key={pr.id}
            className="card p-6 hover:border-blue-900/30 transition-all cursor-pointer animate-slide-up"
            style={{ animationDelay: `${i * 0.1}s` }}
            onClick={() => {
              setSelectedProject(pr);
              setCurrentView("project-detail");
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{
                      background:
                        pr.status === "active"
                          ? "rgba(127,29,29,0.2)"
                          : "rgba(59,130,246,0.2)",
                    }}
                  >
                    {pr.status === "active" ? (
                      <Zap className="w-6 h-6" style={{ color: "#B91C1C" }} />
                    ) : (
                      <Wifi className="w-6 h-6 text-blue-400" />
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    {pr.name}
                  </h3>
                </div>
                <p className="text-sm text-neutral-400 mb-4">
                  {pr.description}
                </p>
              </div>
              <StatusBadge status={pr.status} />
            </div>
            <div className="mb-4">
              <div className="flex justify-between text-sm text-neutral-500 mb-2">
                <span>Прогресс</span>
                <span className="font-medium">{pr.progress}%</span>
              </div>
              <ProgressBar value={pr.progress} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-neutral-500">Тип:</span>
                <p className="text-white font-medium">{pr.type}</p>
              </div>
              <div>
                <span className="text-neutral-500">Заказчик:</span>
                <p className="text-white font-medium">{pr.client}</p>
              </div>
              <div>
                <span className="text-neutral-500">Дедлайн:</span>
                <p className="text-white font-medium">{pr.deadline}</p>
              </div>
              <div>
                <span className="text-neutral-500">CAD:</span>
                <p className="text-white font-medium">
                  {pr.cadFiles.length} шт
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // ==================== RENDER: ARCHIVE ====================
  const viewArchive = (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={goBack}
            className="p-2 rounded-lg hover:bg-neutral-800/50"
          >
            <Home className="w-5 h-5 text-neutral-400" />
          </button>
          <h2 className="text-2xl font-bold text-white">Архив</h2>
        </div>
      </div>
      <div className="grid gap-4">
        {MOCK_PROJECTS.filter(
          (p) => p.status === "archived" || p.status === "completed",
        ).map((pr, i) => (
          <div
            key={pr.id}
            className="card p-6 opacity-75 hover:opacity-100 transition-opacity animate-slide-up"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Archive className="w-5 h-5 text-neutral-500" />
                  <h3 className="text-lg font-semibold text-white">
                    {pr.name}
                  </h3>
                  <StatusBadge status={pr.status} />
                </div>
                <p className="text-sm text-neutral-500 mb-2">
                  {pr.description}
                </p>
                <div className="flex gap-4 text-xs text-neutral-600">
                  <span>{pr.updated}</span>
                  <span>{pr.files} файлов</span>
                </div>
              </div>
              <div className="text-2xl font-bold text-neutral-500">100%</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // ==================== RENDER: SCRIPTS ====================
  const viewScripts_ = (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={goBack}
            className="p-2 rounded-lg hover:bg-neutral-800/50"
          >
            <Home className="w-5 h-5 text-neutral-400" />
          </button>
          <h2 className="text-2xl font-bold text-white">Скрипты AutoCAD</h2>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Upload className="w-4 h-4" />
          Загрузить
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {MOCK_SCRIPTS.map((s, i) => (
          <div
            key={s.id}
            className="card p-6 hover:border-green-900/30 transition-all animate-slide-up"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <FileCode className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">{s.name}</h3>
                <p className="text-xs text-neutral-500">
                  v{s.version} • {s.category}
                </p>
              </div>
            </div>
            <p className="text-sm text-neutral-400 mb-4">{s.description}</p>
            <div className="flex flex-wrap gap-2 mb-4">
              {s.tags.map((t) => (
                <span
                  key={t}
                  className="px-2 py-1 bg-neutral-800 rounded text-xs text-neutral-400"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-neutral-500">
                {s.downloads} скачиваний
              </span>
              <div className="flex gap-2">
                <button className="btn-secondary flex items-center gap-1.5 text-xs">
                  <Eye className="w-3 h-3" />
                  Просмотр
                </button>
                <button
                  className="btn-primary flex items-center gap-1.5 text-xs"
                  style={{
                    background: "linear-gradient(135deg, #166534, #22c55e)",
                  }}
                >
                  <Download className="w-3 h-3" />
                  Скачать
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // ==================== RENDER: REGULATIONS ====================
  const viewRegulations = (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={goBack}
            className="p-2 rounded-lg hover:bg-neutral-800/50"
          >
            <Home className="w-5 h-5 text-neutral-400" />
          </button>
          <h2 className="text-2xl font-bold text-white">Своды правил и ГОСТ</h2>
        </div>
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <BookOpen className="w-4 h-4" />
          <span>Актуально 2026</span>
        </div>
      </div>
      <div className="grid gap-4">
        {MOCK_REGULATIONS.map((r, i) => (
          <div
            key={r.id}
            className="card p-6 hover:border-yellow-900/30 transition-all animate-slide-up"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                    <Scale className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-white">{r.number}</h3>
                      <span
                        className={`px-2 py-0.5 rounded text-xs ${r.status === "active" ? "bg-green-500/20 text-green-400" : r.status === "updated" ? "bg-blue-500/20 text-blue-400" : "bg-neutral-500/20 text-neutral-400"}`}
                      >
                        {r.status === "active"
                          ? "Действует"
                          : r.status === "updated"
                            ? "Обновлен"
                            : "Проект"}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-1">
                      {r.category} • {r.pages} стр.
                    </p>
                  </div>
                </div>
                <p className="text-sm text-neutral-400 mt-3">{r.title}</p>
              </div>
              <div className="ml-4 flex flex-col items-end gap-2">
                <button
                  className="btn-primary flex items-center gap-1.5 text-xs"
                  style={{
                    background: "linear-gradient(135deg, #854d0e, #eab308)",
                  }}
                >
                  <Download className="w-3 h-3" />
                  PDF
                </button>
                <span className="text-xs text-neutral-600">{r.updated}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // ==================== RENDER: PROJECT DETAIL ====================
  const viewProjectDetail = selectedProject ? (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setCurrentView("projects")}
            className="p-2 rounded-lg hover:bg-neutral-800/50"
          >
            <Home className="w-5 h-5 text-neutral-400" />
          </button>
          <h2 className="text-2xl font-bold text-white">
            {selectedProject.name}
          </h2>
          <StatusBadge status={selectedProject.status} />
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary flex items-center gap-2">
            <Edit className="w-4 h-4" />
            Редактировать
          </button>
          <button
            className="btn-primary flex items-center gap-2"
            style={{ background: "linear-gradient(135deg, #7F1D1D, #B91C1C)" }}
          >
            <ExternalLink className="w-4 h-4" />
            AutoCAD
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card p-6">
          <h4 className="text-sm text-neutral-500 mb-1">Прогресс</h4>
          <div className="text-4xl font-bold mb-3" style={{ color: "#B91C1C" }}>
            {selectedProject.progress}%
          </div>
          <ProgressBar value={selectedProject.progress} />
        </div>
        <div className="card p-6">
          <h4 className="text-sm text-neutral-500 mb-1">Заказчик</h4>
          <p className="text-lg font-semibold text-white">
            {selectedProject.client}
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            {selectedProject.type}
          </p>
        </div>
        <div className="card p-6">
          <h4 className="text-sm text-neutral-500 mb-1">Сроки</h4>
          <p className="text-sm text-white">{selectedProject.created}</p>
          <p className="text-sm text-white">{selectedProject.deadline}</p>
        </div>
      </div>
      <div className="card p-6 mb-6">
        <h3 className="text-lg font-semibold text-white mb-3">Описание</h3>
        <p className="text-neutral-400">{selectedProject.description}</p>
      </div>
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">
          Чертежи ({selectedProject.cadFiles.length})
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          {selectedProject.cadFiles.map((f, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-4 bg-neutral-900/50 rounded-lg border border-neutral-800 hover:border-red-900/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                  <FileText className="w-5 h-5" style={{ color: "#B91C1C" }} />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{f}</p>
                  <p className="text-xs text-neutral-500">DWG</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="p-2 rounded hover:bg-neutral-800">
                  <Eye className="w-4 h-4 text-neutral-400" />
                </button>
                <button className="p-2 rounded hover:bg-neutral-800">
                  <Download className="w-4 h-4 text-neutral-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  ) : null;

  // ==================== VIEW MAP ====================
  const viewMap: Record<DashboardView, ReactNode> = {
    main: viewMain,
    projects: viewProjects,
    active: viewActive,
    archive: viewArchive,
    scripts: viewScripts_,
    regulations: viewRegulations,
    "project-detail": viewProjectDetail,
  };

  // ==================== RENDER ====================
  return (
    <div className="relative min-h-screen bg-black">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <ParticleBackground />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(127,29,29,0.08) 0%, rgba(0,0,0,0.98) 60%)",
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
        <header className="bg-neutral-950/70 backdrop-blur-2xl border-b border-neutral-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/dashboard/admin")}
                  className="p-2 rounded-lg hover:bg-neutral-800/50"
                  title="На главную"
                >
                  <Home className="w-5 h-5 text-neutral-400" />
                </button>
                <img
                  src="/logo-header.png"
                  alt="RADONEZH.DEV"
                  className="h-10 w-auto"
                />
                <div className="h-6 w-px bg-neutral-800" />
                <div>
                  <h1 className="text-lg font-semibold text-white">
                    Проектировщик
                  </h1>
                  <p className="text-xs text-neutral-500">
                    Модуль слаботочных систем
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="btn-secondary flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Выйти
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {viewMap[currentView]}
        </main>

        <footer className="mt-12 py-6 border-t border-neutral-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs text-neutral-700">© 2026 RADONEZH.DEV</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
