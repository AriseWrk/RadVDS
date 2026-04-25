import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Filter, Download, Users, X } from "lucide-react";
import { useEngineerStore } from "../../services/engineerStore";
import type {
  Engineer,
  EngineerFilters,
  TaskStatus,
} from "../../types/engineer";
import { EngineerCard } from "../../components/EngineerCard";
import { EngineerPlanModal } from "../../components/EngineerPlanModal";
import { ParticleBackground } from "../../components/ParticleBackground";
import { WaterFlowBackground } from "../../components/WaterFlowBackground";
import { LeftSidebar } from "../../components/LeftSidebar";
import { useAuthStore } from "../../services/authStore";
import { exportEngineersDashboardToExcel } from "../../utils/excelExport";

export function EngineersDashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const {
    engineers,
    isLoading,
    error,
    engineerTotal,
    fetchEngineers,
    clearError,
  } = useEngineerStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus | "">("");
  const [activeEngineer, setActiveEngineer] = useState<Engineer | null>(null);
  const [showPlanModal, setShowPlanModal] = useState(false);

  // Загрузка инженеров
  useEffect(() => {
    const filters: EngineerFilters = {
      search: searchQuery || undefined,
      department: selectedDepartment || undefined,
      is_active: true,
    };
    fetchEngineers(filters);
  }, [searchQuery, selectedDepartment, fetchEngineers]);

  // Обработчик открытия плана инженера
  const handleOpenPlan = (engineer: Engineer) => {
    setActiveEngineer(engineer);
    setShowPlanModal(true);
  };

  // Обработчик экспорта всех заданий
  const handleExportAll = async () => {
    try {
      exportEngineersDashboardToExcel(engineers);
    } catch (err) {
      console.error("Ошибка экспорта:", err);
    }
  };

  // Получение уникальных departments
  const departments = Array.from(new Set(engineers.map((e) => e.department)));

  if (!user) {
    navigate("/login");
    return null;
  }

  return (
    <div className="relative min-h-screen bg-black text-white overflow-hidden">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <WaterFlowBackground />
      <ParticleBackground />

      {/* Left Sidebar */}
      <LeftSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Основной контент */}
      <div
        className="relative transition-all duration-300"
        style={{
          zIndex: 10,
          marginLeft: sidebarCollapsed ? "70px" : "260px",
        }}
      >
        {/* Заголовок */}
        <div className="p-6">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-red-900/50 to-red-800/30 backdrop-blur-sm border border-red-800/30">
                  <Users className="w-8 h-8 text-red-500" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-400 to-red-600 bg-clip-text text-transparent">
                    План заданий инженеров
                  </h1>
                  <p className="text-neutral-400 mt-1">
                    Управление и мониторинг плановых заданий
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleExportAll}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-neutral-900/50 backdrop-blur-sm border border-neutral-700/50 hover:border-red-700/50 transition-all duration-200"
                >
                  <Download className="w-4 h-4 text-red-500" />
                  <span className="text-sm">Экспорт в Excel</span>
                </button>
              </div>
            </div>

            {/* Поиск и фильтры */}
            <div className="flex gap-3 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="text"
                  placeholder="Поиск по ФИО, должности, подразделению..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-lg bg-neutral-900/50 backdrop-blur-sm border border-neutral-700/50 focus:border-red-700/50 focus:outline-none transition-all duration-200 placeholder:text-neutral-500"
                />
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg border transition-all duration-200 ${
                  showFilters
                    ? "bg-red-900/30 border-red-700/50"
                    : "bg-neutral-900/50 border-neutral-700/50 hover:border-neutral-600"
                }`}
              >
                <Filter className="w-4 h-4" />
                <span className="text-sm">Фильтры</span>
              </button>
            </div>

            {/* Панель фильтров */}
            {showFilters && (
              <div className="mt-4 p-4 rounded-lg bg-neutral-900/70 backdrop-blur-sm border border-neutral-700/50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-neutral-300">
                    Параметры фильтрации
                  </h3>
                  <button
                    onClick={() => {
                      setSelectedDepartment("");
                      setSelectedStatus("");
                    }}
                    className="text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
                  >
                    Сбросить
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-400 mb-2">
                      Подразделение
                    </label>
                    <select
                      value={selectedDepartment}
                      onChange={(e) => setSelectedDepartment(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-neutral-700/50 focus:border-red-700/50 focus:outline-none text-sm"
                    >
                      <option value="">Все подразделения</option>
                      {departments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400 mb-2">
                      Статус заданий
                    </label>
                    <select
                      value={selectedStatus}
                      onChange={(e) =>
                        setSelectedStatus(e.target.value as TaskStatus | "")
                      }
                      className="w-full px-3 py-2.5 rounded-lg bg-black/50 border border-neutral-700/50 focus:border-red-700/50 focus:outline-none text-sm"
                    >
                      <option value="">Все статусы</option>
                      <option value="completed">Выполнено</option>
                      <option value="in_progress">В работе</option>
                      <option value="pending">Ожидает</option>
                      <option value="overdue">Просрочено</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Сообщение об ошибке */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-900/20 border border-red-800/50 flex items-center justify-between">
              <p className="text-red-400 text-sm">{error}</p>
              <button
                onClick={clearError}
                className="text-red-400 hover:text-red-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Сетка инженеров */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="w-12 h-12 border-2 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-neutral-400">Загрузка данных...</p>
              </div>
            </div>
          ) : engineers.length === 0 ? (
            <div className="text-center py-20">
              <Users className="w-16 h-16 text-neutral-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-neutral-400 mb-2">
                Инженеры не найдены
              </h3>
              <p className="text-neutral-500">
                Попробуйте изменить параметры поиска
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {engineers.map((engineer) => (
                <EngineerCard
                  key={engineer.id}
                  engineer={engineer}
                  onViewPlan={handleOpenPlan}
                />
              ))}
            </div>
          )}

          {/* Информация о количестве */}
          {!isLoading && engineers.length > 0 && (
            <div className="mt-6 text-center text-sm text-neutral-500">
              Показано {engineers.length} из {engineerTotal} инженеров
            </div>
          )}
        </div>
      </div>

      {/* Модальное окно плана заданий */}
      {showPlanModal && activeEngineer && (
        <EngineerPlanModal
          engineer={activeEngineer}
          onClose={() => {
            setShowPlanModal(false);
            setActiveEngineer(null);
          }}
        />
      )}
    </div>
  );
}
