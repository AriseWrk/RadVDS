import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Database,
  Home,
  User,
  LogOut,
  Server,
  Table2,
  Key,
  Activity,
  Search,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Clock,
  Zap,
  BarChart3,
  Cpu,
  HardDrive,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Shield,
  Lock,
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
  Area,
} from "recharts";

const COLORS = [
  "#DC2626",
  "#059669",
  "#0891B2",
  "#7C3AED",
  "#D97706",
  "#CA8A04",
  "#1D4ED8",
  "#9333EA",
];

export function DatabasePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [overview, setOverview] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [indexes, setIndexes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "overview" | "tables" | "health" | "indexes"
  >("overview");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"size" | "rows" | "name">("size");

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      if (!tokens?.access_token) return;

      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
        headers: { "Content-Type": "application/json" },
      });

      api.interceptors.response.use(
        (r) => r,
        async (error) => {
          if (error.response?.status === 401 && !error.config._retry) {
            error.config._retry = true;
            try {
              await useAuthStore.getState().refreshToken();
              const newTokens = useAuthStore.getState().tokens;
              if (newTokens?.access_token) {
                error.config.headers.Authorization = `Bearer ${newTokens.access_token}`;
                return api(error.config);
              }
            } catch {
              /* handled by store */
            }
          }
          return Promise.reject(error);
        },
      );

      const [overviewRes, healthRes, indexesRes] = await Promise.all([
        api.get("/api/auth/admin/database/overview", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        }),
        api.get("/api/auth/admin/database/health", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        }),
        api.get("/api/auth/admin/database/indexes", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        }),
      ]);

      setOverview(overviewRes.data);
      setHealth(healthRes.data);
      setIndexes(indexesRes.data.indexes || []);
      setError(null);
    } catch (err: any) {
      const msg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Ошибка загрузки данных БД";
      setError(msg);
      console.error("Failed to load DB data:", err);
    } finally {
      setLoading(false);
    }
  }, [tokens]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const filteredTables = (overview?.tables || [])
    .filter((t: any) => t.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a: any, b: any) => {
      if (sortBy === "size") return b.total_size.localeCompare(a.total_size);
      if (sortBy === "rows") return b.row_count - a.row_count;
      return a.name.localeCompare(b.name);
    });

  const tableSizeData = filteredTables.slice(0, 8).map((t: any) => ({
    name: t.name,
    rows: t.row_count,
    size:
      parseInt(
        t.total_size
          .replace(/\s/g, "")
          .replace(/kB/, "000")
          .replace(/MB/, "000000")
          .replace(/GB/, "000000000"),
      ) || t.row_count,
    rawSize: t.total_size,
  }));

  const healthScore = health
    ? (() => {
        let score = 100;
        if (health.long_running_queries > 0) score -= 15;
        if (health.deadlocks > 0) score -= 20;
        if (health.pending_locks > 5) score -= 10;
        if (health.bloated_tables > 0) score -= 10;
        if ((overview?.cache_hit_ratio || 0) < 95) score -= 10;
        if ((overview?.cache_hit_ratio || 0) < 80) score -= 15;
        if ((health.connections?.idle_in_transaction || 0) > 5) score -= 10;
        return Math.max(0, score);
      })()
    : 0;

  const healthStatus =
    healthScore >= 90 ? "healthy" : healthScore >= 70 ? "warning" : "critical";
  const healthColor =
    healthStatus === "healthy"
      ? "#22C55E"
      : healthStatus === "warning"
        ? "#F59E0B"
        : "#EF4444";

  if (loading && !overview) {
    return (
      <div className="relative min-h-screen bg-black overflow-hidden flex items-center justify-center">
        <WaterFlowBackground />
        <div className="text-neutral-400 text-xl">Загрузка данных БД...</div>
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
            <Database className="w-6 h-6" style={{ color: "#0891B2" }} />
            <h1 className="text-xl font-bold text-white">База данных</h1>
            {overview && (
              <span className="text-xs text-neutral-500">
                {overview.database_size}
              </span>
            )}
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
        <main className="p-4 relative z-10 space-y-4">
          {/* Error Banner */}
          {error && (
            <div className="p-4 rounded-lg border border-red-900/40 bg-red-950/30 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-red-200 text-sm">{error}</div>
                <div className="text-red-400/60 text-xs mt-1">
                  Проверьте: 1) Вы вошли как Developer 2) Auth-сервис запущен 3)
                  Токен не истёк
                </div>
              </div>
              <button
                onClick={() => {
                  setError(null);
                  loadData();
                }}
                className="px-3 py-1 rounded bg-red-900/50 text-red-200 text-sm hover:bg-red-900/70"
              >
                Повторить
              </button>
            </div>
          )}

          {/* Top Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <HardDrive className="w-5 h-5 text-cyan-400" />
                <span className="text-xs text-neutral-500">Размер</span>
              </div>
              <div className="text-lg font-bold text-white">
                {overview?.database_size || "—"}
              </div>
            </div>
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <Table2 className="w-5 h-5 text-blue-400" />
                <span className="text-xs text-neutral-500">Таблицы</span>
              </div>
              <div className="text-lg font-bold text-white">
                {overview?.table_count || 0}
              </div>
            </div>
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <Key className="w-5 h-5 text-purple-400" />
                <span className="text-xs text-neutral-500">Индексы</span>
              </div>
              <div className="text-lg font-bold text-white">
                {overview?.index_count || 0}
              </div>
            </div>
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <Zap className="w-5 h-5 text-yellow-400" />
                <span className="text-xs text-neutral-500">Cache Hit</span>
              </div>
              <div
                className="text-lg font-bold"
                style={{
                  color:
                    (overview?.cache_hit_ratio || 0) >= 95
                      ? "#22C55E"
                      : "#F59E0B",
                }}
              >
                {overview?.cache_hit_ratio || 0}%
              </div>
            </div>
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <Activity className="w-5 h-5 text-green-400" />
                <span className="text-xs text-neutral-500">Здоровье</span>
              </div>
              <div className="text-lg font-bold" style={{ color: healthColor }}>
                {healthScore}%
              </div>
            </div>
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <Server className="w-5 h-5 text-red-400" />
                <span className="text-xs text-neutral-500">Подключения</span>
              </div>
              <div className="text-lg font-bold text-white">
                {health?.connections?.total || 0}
              </div>
            </div>
          </div>

          {/* Health Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-6 flex items-center justify-center">
              <div className="text-center">
                <div className="relative w-32 h-32 mx-auto mb-4">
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
                      strokeWidth="6"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke={healthColor}
                      strokeWidth="6"
                      strokeDasharray={`${healthScore * 2.51} 251`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    {healthScore >= 90 ? (
                      <CheckCircle
                        className="w-8 h-8 mb-1"
                        style={{ color: healthColor }}
                      />
                    ) : healthScore >= 70 ? (
                      <AlertTriangle
                        className="w-8 h-8 mb-1"
                        style={{ color: healthColor }}
                      />
                    ) : (
                      <AlertCircle
                        className="w-8 h-8 mb-1"
                        style={{ color: healthColor }}
                      />
                    )}
                    <span className="text-2xl font-bold text-white">
                      {healthScore}%
                    </span>
                  </div>
                </div>
                <div className="text-sm font-medium text-white">
                  Состояние БД
                </div>
                <div className="text-xs mt-1" style={{ color: healthColor }}>
                  {healthStatus === "healthy"
                    ? "Здорова"
                    : healthStatus === "warning"
                      ? "Внимание"
                      : "Критично"}
                </div>
              </div>
            </div>

            {/* Health Details */}
            <div className="lg:col-span-2 bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" style={{ color: "#0891B2" }} />
                Метрики здоровья
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {
                    label: "Активные",
                    value: health?.connections?.active || 0,
                    icon: Zap,
                    color: "#22C55E",
                  },
                  {
                    label: "Ожидание",
                    value: health?.connections?.idle || 0,
                    icon: Clock,
                    color: "#3B82F6",
                  },
                  {
                    label: "В транзакции",
                    value: health?.connections?.idle_in_transaction || 0,
                    icon: Lock,
                    color:
                      health?.connections?.idle_in_transaction > 5
                        ? "#EF4444"
                        : "#F59E0B",
                  },
                  {
                    label: "Долгие запросы",
                    value: health?.long_running_queries || 0,
                    icon: AlertCircle,
                    color:
                      (health?.long_running_queries || 0) > 0
                        ? "#EF4444"
                        : "#22C55E",
                  },
                  {
                    label: "Дедлоки",
                    value: health?.deadlocks || 0,
                    icon: AlertTriangle,
                    color: (health?.deadlocks || 0) > 0 ? "#EF4444" : "#22C55E",
                  },
                  {
                    label: "Блокировки",
                    value: health?.pending_locks || 0,
                    icon: Lock,
                    color:
                      (health?.pending_locks || 0) > 5 ? "#EF4444" : "#22C55E",
                  },
                  {
                    label: "Раздутые таблицы",
                    value: health?.bloated_tables || 0,
                    icon: HardDrive,
                    color:
                      (health?.bloated_tables || 0) > 0 ? "#F59E0B" : "#22C55E",
                  },
                  {
                    label: "Всего подключений",
                    value: health?.connections?.total || 0,
                    icon: Server,
                    color: "#737373",
                  },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <div
                      key={m.label}
                      className="flex items-center gap-3 p-3 rounded-lg bg-neutral-900/30 border border-neutral-800/30"
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ background: `${m.color}22` }}
                      >
                        <Icon className="w-5 h-5" style={{ color: m.color }} />
                      </div>
                      <div>
                        <div className="text-lg font-bold text-white">
                          {m.value}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {m.label}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-neutral-800/50">
            {[
              { id: "overview" as const, label: "Обзор", icon: BarChart3 },
              { id: "tables" as const, label: "Таблицы", icon: Table2 },
              { id: "indexes" as const, label: "Индексы", icon: Key },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? "border-cyan-600 text-white" : "border-transparent text-neutral-400 hover:text-neutral-200"}`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <TrendingUp
                    className="w-5 h-5"
                    style={{ color: "#0891B2" }}
                  />
                  Размер таблиц
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={tableSizeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis
                      dataKey="name"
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
                    />
                    <Bar
                      dataKey="rows"
                      fill="#0891B2"
                      radius={[4, 4, 0, 0]}
                      name="Строки"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Eye className="w-5 h-5" style={{ color: "#22C55E" }} />
                  Распределение строк
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={tableSizeData.filter((t: any) => t.rows > 0)}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={50}
                      paddingAngle={2}
                      dataKey="rows"
                      nameKey="name"
                    >
                      {tableSizeData.map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171717",
                        border: "1px solid #333",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === "tables" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-neutral-800/50 flex items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Поиск таблиц..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-900/50 text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-neutral-500">Сортировка:</span>
                  {(["size", "rows", "name"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSortBy(s)}
                      className={`px-2 py-1 rounded text-xs ${sortBy === s ? "bg-cyan-950/50 text-cyan-400" : "text-neutral-500 hover:text-neutral-300"}`}
                    >
                      {s === "size"
                        ? "Размер"
                        : s === "rows"
                          ? "Строки"
                          : "Имя"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-800/50">
                      {[
                        "Таблица",
                        "Строки",
                        "Размер",
                        "Данные",
                        "Индексы",
                        "Сканирования",
                        "Вставки",
                        "Обновления",
                        "Удаления",
                      ].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold text-neutral-400 uppercase"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/30">
                    {filteredTables.map((t: any, i: number) => (
                      <tr
                        key={t.name}
                        className="hover:bg-neutral-900/30 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ background: COLORS[i % COLORS.length] }}
                            />
                            <span className="font-mono text-white text-xs">
                              {t.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-white font-mono text-xs">
                          {t.row_count.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-cyan-400 font-mono text-xs">
                          {t.total_size}
                        </td>
                        <td className="px-4 py-3 text-neutral-400 font-mono text-xs">
                          {t.data_size}
                        </td>
                        <td className="px-4 py-3 text-purple-400 font-mono text-xs">
                          {t.index_size}
                        </td>
                        <td className="px-4 py-3 text-neutral-400 text-xs">
                          {(
                            t.sequential_scans + t.index_scans
                          ).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-green-400 text-xs">
                          {t.inserts.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-yellow-400 text-xs">
                          {t.updates.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-red-400 text-xs">
                          {t.deletes.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "indexes" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-800/50">
                      {[
                        "Таблица",
                        "Индекс",
                        "Сканирования",
                        "Прочитано",
                        "Получено",
                        "Размер",
                      ].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold text-neutral-400 uppercase"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/30">
                    {indexes.map((idx: any, i: number) => (
                      <tr
                        key={idx.name}
                        className="hover:bg-neutral-900/30 transition-colors"
                      >
                        <td className="px-4 py-3 font-mono text-white text-xs">
                          {idx.table}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Key className="w-3 h-3 text-purple-400" />
                            <span className="font-mono text-purple-400 text-xs">
                              {idx.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-blue-400 text-xs">
                          {idx.scans.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-neutral-400 text-xs">
                          {idx.tuples_read.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-green-400 text-xs">
                          {idx.tuples_fetched.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-cyan-400 font-mono text-xs">
                          {idx.size}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Refresh button */}
          <div className="flex justify-center">
            <button
              onClick={loadData}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800/50 transition-colors text-sm"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
              Обновить данные
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
