import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  BarChart3,
  Home,
  User,
  Shield,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertCircle,
  CheckCircle,
  XCircle,
  AlertTriangle,
  LogOut,
  Users,
  Activity,
  Building2,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { WaterFlowBackground } from "../components/WaterFlowBackground";
import { LeftSidebar } from "../components/LeftSidebar";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";

interface DepartmentStats {
  department: string;
  user_count: number;
  active_users: number;
  roles: string[];
}

interface KPI {
  kpi_name: string;
  value: number;
  target: number;
  unit: string;
  trend: string;
  status: string;
}

interface AnalyticsData {
  overview: {
    total_users: number;
    active_users: number;
    inactive_users: number;
    total_roles: number;
    system_roles: number;
    custom_roles: number;
    users_by_role: any[];
    users_by_department: DepartmentStats[];
    user_activity_last_30_days: { date: string; count: number }[];
    newest_users: any[];
    department_coverage: number;
    avg_users_per_department: number;
  };
  kpis: KPI[];
  top_departments: DepartmentStats[];
  recent_activity: any[];
}

const KPI_STATUS_CONFIG: Record<
  string,
  { color: string; icon: any; bg: string }
> = {
  good: { color: "#22C55E", icon: CheckCircle, bg: "rgba(34, 197, 94, 0.1)" },
  warning: {
    color: "#F59E0B",
    icon: AlertTriangle,
    bg: "rgba(245, 158, 11, 0.1)",
  },
  critical: { color: "#EF4444", icon: XCircle, bg: "rgba(239, 68, 68, 0.1)" },
};

const TREND_ICONS: Record<string, any> = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  stable: Minus,
};

const CHART_COLORS = [
  "#DC2626",
  "#059669",
  "#0891B2",
  "#7C3AED",
  "#D97706",
  "#CA8A04",
  "#1D4ED8",
  "#9333EA",
  "#0D9488",
  "#EA580C",
];

export function AnalyticsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "overview" | "departments" | "roles" | "activity"
  >("overview");

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      if (!tokens?.access_token) throw new Error("Не авторизован");

      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
        headers: { "Content-Type": "application/json" },
      });

      // Add interceptor for auto token refresh
      api.interceptors.response.use(
        (r) => r,
        async (error) => {
          const original = error.config;
          if (error.response?.status === 401 && !original._retry) {
            original._retry = true;
            try {
              const store = useAuthStore.getState();
              await store.refreshToken();
              const newTokens = useAuthStore.getState().tokens;
              if (newTokens?.access_token) {
                original.headers.Authorization = `Bearer ${newTokens.access_token}`;
                return api(original);
              }
            } catch {
              // Will be handled by outer catch
            }
          }
          return Promise.reject(error);
        },
      );

      const response = await api.get("/api/auth/admin/analytics", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });

      setData(response.data);
      setError(null);
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          "Ошибка загрузки аналитики",
      );
    } finally {
      setLoading(false);
    }
  }, [tokens]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const formatNumber = (n: number) => n.toLocaleString("ru-RU");

  if (loading) {
    return (
      <div className="relative min-h-screen bg-black overflow-hidden flex items-center justify-center">
        <WaterFlowBackground />
        <div className="text-neutral-400 text-xl">Загрузка аналитики...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="relative min-h-screen bg-black overflow-hidden flex items-center justify-center">
        <WaterFlowBackground />
        <div className="text-red-400 text-xl">{error || "Нет данных"}</div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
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
            <BarChart3 className="w-6 h-6" style={{ color: "#B91C1C" }} />
            <h1 className="text-xl font-bold text-white">Аналитика</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%)",
                }}
              >
                <User className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm text-white font-medium">
                {user?.username}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="btn-secondary flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main */}
        <main className="p-6 relative z-10 space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {data.kpis.map((kpi) => {
              const statusCfg =
                KPI_STATUS_CONFIG[kpi.status] || KPI_STATUS_CONFIG.warning;
              const StatusIcon = statusCfg.icon;
              const TrendIcon = TREND_ICONS[kpi.trend] || Minus;
              return (
                <div
                  key={kpi.kpi_name}
                  className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-4 hover:border-neutral-700/50 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <StatusIcon
                      className="w-5 h-5"
                      style={{ color: statusCfg.color }}
                    />
                    <div
                      className="flex items-center gap-1"
                      style={{ color: statusCfg.color }}
                    >
                      <TrendIcon className="w-3 h-3" />
                      <span className="text-xs">
                        {kpi.trend === "up"
                          ? "Рост"
                          : kpi.trend === "down"
                            ? "Снижение"
                            : "Стабильно"}
                      </span>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">
                    {kpi.unit === "%"
                      ? `${kpi.value}%`
                      : formatNumber(kpi.value)}
                  </div>
                  <div className="text-xs text-neutral-400">{kpi.kpi_name}</div>
                  <div className="mt-2 h-1 rounded-full bg-neutral-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, (kpi.value / (kpi.target || 1)) * 100)}%`,
                        background: statusCfg.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-neutral-800/50">
            {[
              { id: "overview" as const, label: "Обзор", icon: BarChart3 },
              { id: "departments" as const, label: "Отделы", icon: Building2 },
              { id: "roles" as const, label: "Роли", icon: Shield },
              { id: "activity" as const, label: "Активность", icon: Activity },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-red-600 text-white"
                      : "border-transparent text-neutral-400 hover:text-neutral-200"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Users by Department */}
              <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Building2 className="w-5 h-5" style={{ color: "#B91C1C" }} />
                  Пользователи по отделам
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={data.overview.users_by_department
                      .filter((d) => d.user_count > 0)
                      .slice(0, 8)}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis
                      dataKey="department"
                      tick={{ fill: "#737373", fontSize: 10 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis tick={{ fill: "#737373" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171717",
                        border: "1px solid #333",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#fff" }}
                    />
                    <Bar
                      dataKey="user_count"
                      fill="#B91C1C"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Department Coverage */}
              <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <TrendingUp
                    className="w-5 h-5"
                    style={{ color: "#22C55E" }}
                  />
                  Покрытие отделов
                </h3>
                <div className="flex items-center justify-center mb-4">
                  <div className="relative w-40 h-40">
                    <svg
                      className="w-full h-full -rotate-90"
                      viewBox="0 0 100 100"
                    >
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="#333"
                        strokeWidth="8"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke={
                          data.overview.department_coverage >= 80
                            ? "#22C55E"
                            : data.overview.department_coverage >= 50
                              ? "#F59E0B"
                              : "#EF4444"
                        }
                        strokeWidth="8"
                        strokeDasharray={`${data.overview.department_coverage * 2.51} 251`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-3xl font-bold text-white">
                        {data.overview.department_coverage}%
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-400">
                      {data.overview.active_users}
                    </div>
                    <div className="text-xs text-neutral-400">Активные</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-400">
                      {data.overview.inactive_users}
                    </div>
                    <div className="text-xs text-neutral-400">Неактивные</div>
                  </div>
                </div>
              </div>

              {/* Newest Users */}
              <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" style={{ color: "#3B82F6" }} />
                  Новые пользователи
                </h3>
                <div className="space-y-3">
                  {data.overview.newest_users.slice(0, 5).map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-neutral-900/50 transition-colors"
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{
                          background:
                            "linear-gradient(135deg, #7F1D1D, #B91C1C)",
                        }}
                      >
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-white truncate">
                          {u.full_name || u.username}
                        </div>
                        <div className="text-xs text-neutral-500">{u.role}</div>
                      </div>
                      <div className="text-xs text-neutral-600">
                        {new Date(u.created_at).toLocaleDateString("ru-RU")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5" style={{ color: "#F59E0B" }} />
                  Последняя активность
                </h3>
                <div className="space-y-3">
                  {data.recent_activity.slice(0, 8).map((a, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-2 rounded-lg"
                    >
                      <div className="w-2 h-2 rounded-full mt-2 bg-red-600 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-white">{a.details}</div>
                        <div className="text-xs text-neutral-500">
                          {new Date(a.timestamp).toLocaleString("ru-RU")}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "departments" && (
            <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Building2 className="w-5 h-5" style={{ color: "#B91C1C" }} />
                Статистика по отделам
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {data.overview.users_by_department.map((dept, i) => (
                  <div
                    key={dept.department}
                    className="p-4 rounded-lg border border-neutral-800/50 hover:border-neutral-700/50 transition-all"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-white truncate">
                        {dept.department}
                      </span>
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0 ml-2"
                        style={{
                          background: CHART_COLORS[i % CHART_COLORS.length],
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div>
                        <div className="text-xl font-bold text-white">
                          {dept.user_count}
                        </div>
                        <div className="text-[10px] text-neutral-500">
                          Всего
                        </div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-green-400">
                          {dept.active_users}
                        </div>
                        <div className="text-[10px] text-neutral-500">
                          Активные
                        </div>
                      </div>
                    </div>
                    {dept.roles.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {dept.roles.slice(0, 3).map((r) => (
                          <span
                            key={r}
                            className="px-1.5 py-0.5 text-[9px] bg-neutral-900 text-neutral-400 rounded border border-neutral-800"
                          >
                            {r}
                          </span>
                        ))}
                        {dept.roles.length > 3 && (
                          <span className="text-[9px] text-neutral-600">
                            +{dept.roles.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "roles" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5" style={{ color: "#B91C1C" }} />
                  Распределение по ролям
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={data.overview.users_by_role.filter(
                        (r) => r.user_count > 0,
                      )}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={50}
                      paddingAngle={2}
                      dataKey="user_count"
                      nameKey="display_name"
                    >
                      {data.overview.users_by_role.map((_, i) => (
                        <Cell
                          key={i}
                          fill={CHART_COLORS[i % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171717",
                        border: "1px solid #333",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#fff" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="text-center text-sm text-neutral-400">
                  {data.overview.total_roles} ролей (
                  {data.overview.system_roles} системных,{" "}
                  {data.overview.custom_roles} кастомных)
                </div>
              </div>

              <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Роли и пользователи
                </h3>
                <div className="space-y-3">
                  {data.overview.users_by_role
                    .filter((r) => r.user_count > 0)
                    .map((r, i) => (
                      <div key={r.name} className="flex items-center gap-3">
                        <div
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{
                            background:
                              r.color || CHART_COLORS[i % CHART_COLORS.length],
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-white truncate">
                            {r.display_name}
                          </div>
                          <div className="text-xs text-neutral-500">
                            @{r.name}
                          </div>
                        </div>
                        <div className="text-lg font-bold text-white">
                          {r.user_count}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5" style={{ color: "#22C55E" }} />
                Активность за 30 дней
              </h3>
              {data.overview.user_activity_last_30_days.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={data.overview.user_activity_last_30_days}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: "#737373", fontSize: 10 }}
                    />
                    <YAxis tick={{ fill: "#737373" }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171717",
                        border: "1px solid #333",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#fff" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#22C55E"
                      fill="rgba(34, 197, 94, 0.2)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-neutral-500 py-12">
                  Нет данных за последний месяц
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
