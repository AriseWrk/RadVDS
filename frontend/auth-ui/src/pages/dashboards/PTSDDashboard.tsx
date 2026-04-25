import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut, User, Shield, Home, Table, FileText, Users, Wrench, Calculator,
  Mail, Building2, Landmark, Contact, Briefcase, Search, Plus, Eye,
  ChevronRight, Menu, X,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";

// ==================== TYPES ====================

type PTSView = "dashboard" | "tables" | "task-plan" | "engineers" | "designers" | "estimates";

interface AccountingEntry {
  id: string; name: string; type: string; inn: string; contact: string; status: string;
}

// ==================== MOCK DATA ====================

const MOCK_MAIL_MOW: AccountingEntry[] = [
  { id: "1", name: "ООО «Почта России»", type: "Юр.лицо", inn: "7701234567", contact: "info@pochta.ru", status: "active" },
  { id: "2", name: "Почтовое отделение №1", type: "Филиал", inn: "7701234568", contact: "po1@pochta.ru", status: "active" },
  { id: "3", name: "Почтовое отделение №5", type: "Филиал", inn: "7701234569", contact: "po5@pochta.ru", status: "pending" },
];

const MOCK_MAIL_MO: AccountingEntry[] = [
  { id: "1", name: "МО Почта «Подольск»", type: "Филиал", inn: "5001234567", contact: "podolsk@mo-pochta.ru", status: "active" },
  { id: "2", name: "МО Почта «Одинцово»", type: "Филиал", inn: "5001234568", contact: "odintsovo@mo-pochta.ru", status: "active" },
];

const MOCK_BANKS: AccountingEntry[] = [
  { id: "1", name: "ПАО «Сбербанк»", type: "Банк", inn: "7707083893", contact: "sberbank.ru", status: "active" },
  { id: "2", name: "АО «Альфа-Банк»", type: "Банк", inn: "7728168971", contact: "alfabank.ru", status: "active" },
  { id: "3", name: "ПАО «ВТБ»", type: "Банк", inn: "7702070133", contact: "vtb.ru", status: "active" },
];

const MOCK_INDIVIDUALS: AccountingEntry[] = [
  { id: "1", name: "Иванов Иван Иванович", type: "Физ.лицо", inn: "770123456789", contact: "+7(999)123-45-67", status: "active" },
  { id: "2", name: "Петрова Анна Сергеевна", type: "Физ.лицо", inn: "770123456790", contact: "+7(999)765-43-21", status: "active" },
];

const MOCK_LEGAL: AccountingEntry[] = [
  { id: "1", name: "ООО «СтройМонтаж»", type: "Юр.лицо", inn: "7701234567", contact: "info@stroymontazh.ru", status: "active" },
  { id: "2", name: "АО «Инженерные системы»", type: "Юр.лицо", inn: "7701234568", contact: "info@eng-sys.ru", status: "active" },
];

const MOCK_ENGINEERS = [
  { id: "1", name: "Сидоров Алексей", specialization: "Видеонаблюдение", load: 3, status: "busy" },
  { id: "2", name: "Кузнецов Дмитрий", specialization: "СКУД", load: 1, status: "free" },
  { id: "3", name: "Морозова Елена", specialization: "ОПС", load: 2, status: "busy" },
  { id: "4", name: "Волков Игорь", specialization: "СКС", load: 0, status: "free" },
];

const MOCK_DESIGNERS = [
  { id: "1", name: "Архипова Мария", specialization: "Видеонаблюдение", projects: 2, status: "busy" },
  { id: "2", name: "Козлов Андрей", specialization: "СКУД", projects: 1, status: "free" },
  { id: "3", name: "Новикова Ольга", specialization: "ОПС", projects: 3, status: "busy" },
];

const MOCK_ESTIMATES = [
  { id: "1", name: "Смета БЦ Горизонт", project: "Видеонаблюдение", amount: "1 250 000 ₽", status: "approved" },
  { id: "2", name: "Смета Офис Альфа", project: "СКУД", amount: "850 000 ₽", status: "pending" },
  { id: "3", name: "Смета Склад", project: "ОПС", amount: "2 100 000 ₽", status: "draft" },
];

const MOCK_TABLES = [
  { id: "1", name: "Учет проектов", rows: 45, updated: "2026-04-11", category: "Проекты" },
  { id: "2", name: "Учет инженеров", rows: 12, updated: "2026-04-10", category: "Персонал" },
  { id: "3", name: "Учет оборудования", rows: 234, updated: "2026-04-12", category: "Материалы" },
  { id: "4", name: "Учет смет", rows: 28, updated: "2026-04-09", category: "Финансы" },
  { id: "5", name: "Учет контрагентов", rows: 67, updated: "2026-04-11", category: "Контрагенты" },
];

const MOCK_TASK_PLANS = [
  { id: "1", title: "Проектирование ВН БЦ Горизонт", assignee: "Архипова М.", deadline: "2026-05-01", status: "in_progress" },
  { id: "2", title: "Разработка СКУД Офис Альфа", assignee: "Козлов А.", deadline: "2026-06-15", status: "planned" },
  { id: "3", title: "Монтаж ОПС Склад", assignee: "Сидоров А.", deadline: "2026-04-20", status: "done" },
];

// ==================== HELPER COMPONENTS ====================

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; text: string; label: string }> = {
    active: { bg: "bg-green-500/20", text: "text-green-400", label: "Активен" },
    busy: { bg: "bg-red-500/20", text: "text-red-400", label: "Занят" },
    free: { bg: "bg-green-500/20", text: "text-green-400", label: "Свободен" },
    pending: { bg: "bg-yellow-500/20", text: "text-yellow-400", label: "Ожидание" },
    approved: { bg: "bg-green-500/20", text: "text-green-400", label: "Утверждена" },
    draft: { bg: "bg-neutral-500/20", text: "text-neutral-400", label: "Черновик" },
    in_progress: { bg: "bg-blue-500/20", text: "text-blue-400", label: "В работе" },
    planned: { bg: "bg-purple-500/20", text: "text-purple-400", label: "Запланировано" },
    done: { bg: "bg-green-500/20", text: "text-green-400", label: "Выполнено" },
  };
  const c = map[status] || map.pending;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
      {c.label}
    </span>
  );
}

// ==================== PTS SIDEBAR ====================

interface PTSSidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  currentView: PTSView;
  onNavigate: (view: PTSView) => void;
}

function PTSSidebar({ isCollapsed, onToggle, currentView, onNavigate }: PTSSidebarProps) {
  const navigate = useNavigate();

  const menuItems: { id: PTSView; icon: React.ElementType; label: string }[] = [
    { id: "dashboard", icon: Home, label: "Главная" },
    { id: "tables", icon: Table, label: "Таблицы учета" },
    { id: "task-plan", icon: FileText, label: "Создать план задание" },
    { id: "engineers", icon: Wrench, label: "Инженеры" },
    { id: "designers", icon: Users, label: "Проектировщики" },
    { id: "estimates", icon: Calculator, label: "Сметы" },
  ];

  return (
    <div
      className={`fixed left-0 top-16 bottom-0 bg-neutral-950/90 backdrop-blur-2xl border-r border-neutral-800/50 transition-all duration-300 z-30 ${
        isCollapsed ? "w-[70px]" : "w-[260px]"
      }`}
    >
      <div className="flex items-center justify-between p-4 border-b border-neutral-800/50">
        {!isCollapsed && <h2 className="text-white font-semibold">ПТС</h2>}
        <button onClick={onToggle} className="p-1.5 rounded-lg hover:bg-neutral-800/50 text-neutral-400">
          {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <nav className="p-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${
                isActive
                  ? "bg-red-950/40 border border-red-900/40"
                  : "hover:bg-neutral-800/30"
              }`}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-red-400" : "text-neutral-400"}`} />
              {!isCollapsed && <span className={`text-sm ${isActive ? "text-white" : "text-neutral-400"}`}>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {!isCollapsed && (
        <div className="absolute bottom-4 left-3 right-3">
          <button
            onClick={() => navigate("/dashboard/admin")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-neutral-800/30 text-neutral-400 text-sm"
          >
            <Home className="w-4 h-4" />
            <span>На главную</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ==================== MAIN COMPONENT ====================

export function PTSDDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentView, setCurrentView] = useState<PTSView>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = useCallback(async () => { await logout(); navigate("/login"); }, [logout, navigate]);

  const goTo = useCallback((v: PTSView) => { setCurrentView(v); setSearchQuery(""); }, []);

  const sidebarLeft = (
    <PTSSidebar
      isCollapsed={sidebarCollapsed}
      onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      currentView={currentView}
      onNavigate={goTo}
    />
  );

  // ==================== RENDER: DASHBOARD ====================
  const viewDashboard = (
    <>
      <div className="card p-8 mb-8 animate-slide-up">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: "linear-gradient(135deg, #1E3A5F 0%, #3B82F6 100%)" }}>
              <Building2 className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Производственно-технический отдел</h2>
              <p className="text-neutral-400">Учет, планирование и контроль</p>
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-2 text-sm text-neutral-500"><User className="w-4 h-4" /><span>{user?.username}</span></div>
                <div className="flex items-center gap-2 text-sm text-neutral-500"><Shield className="w-4 h-4" /><span>ПТС</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div onClick={() => goTo("tables")} className="card p-6 hover:border-blue-900/50 transition-all duration-300 cursor-pointer animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center" style={{ background: "rgba(59, 130, 246, 0.2)" }}><Table className="w-7 h-7 text-blue-400" /></div>
            <span className="text-2xl font-bold text-white">{MOCK_TABLES.length}</span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Таблицы учета</h3>
          <p className="text-sm text-neutral-500">Реестры и справочники</p>
        </div>

        <div onClick={() => goTo("task-plan")} className="card p-6 hover:border-green-900/50 transition-all duration-300 cursor-pointer animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-green-500/20"><FileText className="w-7 h-7 text-green-400" /></div>
            <span className="text-2xl font-bold text-white">{MOCK_TASK_PLANS.length}</span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">План задания</h3>
          <p className="text-sm text-neutral-500">Создание и управление</p>
        </div>

        <div onClick={() => goTo("engineers")} className="card p-6 hover:border-purple-900/50 transition-all duration-300 cursor-pointer animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-purple-500/20"><Wrench className="w-7 h-7 text-purple-400" /></div>
            <span className="text-2xl font-bold text-white">{MOCK_ENGINEERS.length}</span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Инженеры</h3>
          <p className="text-sm text-neutral-500">Загрузка и статус</p>
        </div>

        <div onClick={() => goTo("designers")} className="card p-6 hover:border-yellow-900/50 transition-all duration-300 cursor-pointer animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-yellow-500/20"><Users className="w-7 h-7 text-yellow-400" /></div>
            <span className="text-2xl font-bold text-white">{MOCK_DESIGNERS.length}</span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Проектировщики</h3>
          <p className="text-sm text-neutral-500">Специализация и проекты</p>
        </div>

        <div onClick={() => goTo("estimates")} className="card p-6 hover:border-red-900/50 transition-all duration-300 cursor-pointer animate-slide-up md:col-span-2 lg:col-span-1" style={{ animationDelay: "0.5s" }}>
          <div className="flex items-start justify-between mb-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-red-500/20"><Calculator className="w-7 h-7 text-red-400" /></div>
            <span className="text-2xl font-bold text-white">{MOCK_ESTIMATES.length}</span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Сметы</h3>
          <p className="text-sm text-neutral-500">Стоимость и статусы</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div onClick={() => setCurrentView("tables")} className="card p-6 hover:border-cyan-900/50 transition-all duration-300 cursor-pointer animate-slide-up" style={{ animationDelay: "0.6s" }}>
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-cyan-500/20"><Mail className="w-6 h-6 text-cyan-400" /></div>
            <div><h3 className="font-semibold text-white">Почты Москва</h3><p className="text-sm text-neutral-500">{MOCK_MAIL_MOW.length} записей</p></div>
          </div>
        </div>

        <div onClick={() => setCurrentView("tables")} className="card p-6 hover:border-teal-900/50 transition-all duration-300 cursor-pointer animate-slide-up" style={{ animationDelay: "0.7s" }}>
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-teal-500/20"><Mail className="w-6 h-6 text-teal-400" /></div>
            <div><h3 className="font-semibold text-white">Почты МО</h3><p className="text-sm text-neutral-500">{MOCK_MAIL_MO.length} записей</p></div>
          </div>
        </div>

        <div onClick={() => setCurrentView("tables")} className="card p-6 hover:border-indigo-900/50 transition-all duration-300 cursor-pointer animate-slide-up" style={{ animationDelay: "0.8s" }}>
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-indigo-500/20"><Landmark className="w-6 h-6 text-indigo-400" /></div>
            <div><h3 className="font-semibold text-white">Банки</h3><p className="text-sm text-neutral-500">{MOCK_BANKS.length} записей</p></div>
          </div>
        </div>

        <div onClick={() => setCurrentView("tables")} className="card p-6 hover:border-orange-900/50 transition-all duration-300 cursor-pointer animate-slide-up" style={{ animationDelay: "0.9s" }}>
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-orange-500/20"><Contact className="w-6 h-6 text-orange-400" /></div>
            <div><h3 className="font-semibold text-white">Физ.лица</h3><p className="text-sm text-neutral-500">{MOCK_INDIVIDUALS.length} записей</p></div>
          </div>
        </div>

        <div onClick={() => setCurrentView("tables")} className="card p-6 hover:border-emerald-900/50 transition-all duration-300 cursor-pointer animate-slide-up md:col-span-2 lg:col-span-2" style={{ animationDelay: "1.0s" }}>
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-emerald-500/20"><Briefcase className="w-6 h-6 text-emerald-400" /></div>
            <div><h3 className="font-semibold text-white">Юр.лица</h3><p className="text-sm text-neutral-500">{MOCK_LEGAL.length} записей</p></div>
          </div>
        </div>
      </div>
    </>
  );

  // ==================== RENDER: TABLES ====================
  const viewTables = (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button onClick={() => goTo("dashboard")} className="p-2 rounded-lg hover:bg-neutral-800/50"><Home className="w-5 h-5 text-neutral-400" /></button>
          <h2 className="text-2xl font-bold text-white">Таблицы учета</h2>
        </div>
        <button className="btn-primary flex items-center gap-2" style={{ background: "linear-gradient(135deg, #1E3A5F, #3B82F6)" }}><Plus className="w-4 h-4" />Создать</button>
      </div>
      <div className="grid gap-4">
        {MOCK_TABLES.map((t, i) => (
          <div key={t.id} className="card p-6 hover:border-blue-900/30 transition-all cursor-pointer animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-blue-500/20"><Table className="w-6 h-6 text-blue-400" /></div>
                <div><h3 className="font-semibold text-white">{t.name}</h3><p className="text-sm text-neutral-500">{t.category} • {t.rows} записей • Обновлено {t.updated}</p></div>
              </div>
              <div className="flex gap-2">
                <button className="btn-secondary flex items-center gap-1.5 text-xs"><Eye className="w-3 h-3" />Открыть</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sub-sections for accounting data */}
      <div className="mt-8 space-y-6">
        {[
          { title: "Почты Москва", data: MOCK_MAIL_MOW, icon: Mail, color: "cyan" },
          { title: "Почты МО", data: MOCK_MAIL_MO, icon: Mail, color: "teal" },
          { title: "Банки", data: MOCK_BANKS, icon: Landmark, color: "indigo" },
          { title: "Физ.лица", data: MOCK_INDIVIDUALS, icon: Contact, color: "orange" },
          { title: "Юр.лица", data: MOCK_LEGAL, icon: Briefcase, color: "emerald" },
        ].map((section) => (
          <div key={section.title} className="card p-6 animate-slide-up">
            <h3 className="text-lg font-semibold text-white mb-4">{section.title}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-800">
                    <th className="text-left py-2 px-3 text-neutral-500 font-medium">Наименование</th>
                    <th className="text-left py-2 px-3 text-neutral-500 font-medium">Тип</th>
                    <th className="text-left py-2 px-3 text-neutral-500 font-medium">ИНН</th>
                    <th className="text-left py-2 px-3 text-neutral-500 font-medium">Контакт</th>
                    <th className="text-left py-2 px-3 text-neutral-500 font-medium">Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {section.data.map((row) => (
                    <tr key={row.id} className="border-b border-neutral-800/50 hover:bg-neutral-900/30">
                      <td className="py-2 px-3 text-white">{row.name}</td>
                      <td className="py-2 px-3 text-neutral-400">{row.type}</td>
                      <td className="py-2 px-3 text-neutral-400">{row.inn}</td>
                      <td className="py-2 px-3 text-neutral-400">{row.contact}</td>
                      <td className="py-2 px-3"><StatusBadge status={row.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // ==================== RENDER: TASK PLAN ====================
  const viewTaskPlan = (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button onClick={() => goTo("dashboard")} className="p-2 rounded-lg hover:bg-neutral-800/50"><Home className="w-5 h-5 text-neutral-400" /></button>
          <h2 className="text-2xl font-bold text-white">План заданий</h2>
        </div>
        <button className="btn-primary flex items-center gap-2" style={{ background: "linear-gradient(135deg, #166534, #22c55e)" }}><Plus className="w-4 h-4" />Создать задание</button>
      </div>
      <div className="grid gap-4">
        {MOCK_TASK_PLANS.map((task, i) => (
          <div key={task.id} className="card p-6 hover:border-green-900/30 transition-all cursor-pointer animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-white">{task.title}</h3>
                <p className="text-sm text-neutral-500 mt-1">Исполнитель: {task.assignee} • Дедлайн: {task.deadline}</p>
              </div>
              <StatusBadge status={task.status} />
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // ==================== RENDER: ENGINEERS ====================
  const viewEngineers = (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button onClick={() => goTo("dashboard")} className="p-2 rounded-lg hover:bg-neutral-800/50"><Home className="w-5 h-5 text-neutral-400" /></button>
          <h2 className="text-2xl font-bold text-white">Инженеры</h2>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {MOCK_ENGINEERS.map((eng, i) => (
          <div key={eng.id} className="card p-6 hover:border-purple-900/30 transition-all animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-purple-500/20"><Wrench className="w-6 h-6 text-purple-400" /></div>
                <div><h3 className="font-semibold text-white">{eng.name}</h3><p className="text-sm text-neutral-500">{eng.specialization}</p></div>
              </div>
              <StatusBadge status={eng.status} />
            </div>
            <div className="text-sm text-neutral-500">Загрузка: {eng.load} проект(ов)</div>
          </div>
        ))}
      </div>
    </>
  );

  // ==================== RENDER: DESIGNERS ====================
  const viewDesigners = (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button onClick={() => goTo("dashboard")} className="p-2 rounded-lg hover:bg-neutral-800/50"><Home className="w-5 h-5 text-neutral-400" /></button>
          <h2 className="text-2xl font-bold text-white">Проектировщики</h2>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {MOCK_DESIGNERS.map((des, i) => (
          <div key={des.id} className="card p-6 hover:border-yellow-900/30 transition-all animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-yellow-500/20"><Users className="w-6 h-6 text-yellow-400" /></div>
                <div><h3 className="font-semibold text-white">{des.name}</h3><p className="text-sm text-neutral-500">{des.specialization}</p></div>
              </div>
              <StatusBadge status={des.status} />
            </div>
            <div className="text-sm text-neutral-500">Проектов: {des.projects}</div>
          </div>
        ))}
      </div>
    </>
  );

  // ==================== RENDER: ESTIMATES ====================
  const viewEstimates = (
    <>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button onClick={() => goTo("dashboard")} className="p-2 rounded-lg hover:bg-neutral-800/50"><Home className="w-5 h-5 text-neutral-400" /></button>
          <h2 className="text-2xl font-bold text-white">Сметы</h2>
        </div>
        <button className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />Новая смета</button>
      </div>
      <div className="grid gap-4">
        {MOCK_ESTIMATES.map((est, i) => (
          <div key={est.id} className="card p-6 hover:border-red-900/30 transition-all cursor-pointer animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-white">{est.name}</h3>
              <StatusBadge status={est.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-500">{est.project}</span>
              <span className="text-lg font-bold" style={{ color: "#3B82F6" }}>{est.amount}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  // ==================== VIEW MAP ====================
  const viewMap: Record<PTSView, React.ReactNode> = {
    dashboard: viewDashboard,
    tables: viewTables,
    "task-plan": viewTaskPlan,
    engineers: viewEngineers,
    designers: viewDesigners,
    estimates: viewEstimates,
  };

  // ==================== RENDER ====================
  return (
    <div className="relative min-h-screen bg-black">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <ParticleBackground />
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse at center, rgba(30, 58, 95, 0.08) 0%, rgba(0, 0, 0, 0.98) 60%)", zIndex: 1 }} />

      {sidebarLeft}

      <div className="relative transition-all duration-300" style={{ zIndex: 10, marginLeft: sidebarCollapsed ? "70px" : "260px" }}>
        <header className="bg-neutral-950/70 backdrop-blur-2xl border-b border-neutral-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => navigate("/dashboard/admin")} className="p-2 rounded-lg hover:bg-neutral-800/50" title="На главную"><Home className="w-5 h-5 text-neutral-400" /></button>
                <img src="/logo-header.png" alt="RADONEZH.DEV" className="h-10 w-auto" />
                <div className="h-6 w-px bg-neutral-800" />
                <div><h1 className="text-lg font-semibold text-white">ПТС</h1><p className="text-xs text-neutral-500">Производственно-технический отдел</p></div>
              </div>
              <button onClick={handleLogout} className="btn-secondary flex items-center gap-2"><LogOut className="w-4 h-4" />Выйти</button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {viewMap[currentView]}
        </main>

        <footer className="mt-12 py-6 border-t border-neutral-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"><p className="text-xs text-neutral-700">© 2026 RADONEZH.DEV — ПТС</p></div>
        </footer>
      </div>
    </div>
  );
}
