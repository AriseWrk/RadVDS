import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Crown,
  Home,
  TrendingUp,
  Users,
  AlertTriangle,
  Target,
  BarChart3,
  Search,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  DollarSign,
  CheckCircle,
  Clock,
  AlertCircle,
  LogOut,
  User,
  ChevronDown,
  ChevronRight,
  Eye,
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
} from "recharts";

const STATUS_COLORS: Record<string, string> = {
  planned: "#6B7280",
  in_progress: "#3B82F6",
  completed: "#22C55E",
  critical: "#EF4444",
  warning: "#F59E0B",
  info: "#3B82F6",
  high: "#EF4444",
  medium: "#F59E0B",
  low: "#22C55E",
};
const TREND_ICONS: Record<string, any> = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  stable: Minus,
};
const TREND_COLORS: Record<string, string> = {
  up: "#22C55E",
  down: "#EF4444",
  stable: "#737373",
};

export function PresidentPage() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [activeTab, setActiveTab] = useState<
    "overview" | "goals" | "alerts" | "kpis"
  >("overview");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const loadData = useCallback(async () => {
    if (!tokens?.access_token) return;
    try {
      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
      });
      api.interceptors.response.use(
        (r) => r,
        async (err) => {
          if (err.response?.status === 401 && !err.config._retry) {
            err.config._retry = true;
            try {
              await useAuthStore.getState().refreshToken();
              const nt = useAuthStore.getState().tokens;
              if (nt?.access_token) {
                err.config.headers.Authorization = `Bearer ${nt.access_token}`;
                return api(err.config);
              }
            } catch {}
          }
          return Promise.reject(err);
        },
      );
      const res = await api.get("/api/auth/admin/president/dashboard", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      setData(res.data);
    } catch (err) {
      console.error(err);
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

  const tabs = [
    { id: "overview" as const, label: "Обзор", icon: Crown },
    { id: "goals" as const, label: "Стратегические цели", icon: Target },
    { id: "alerts" as const, label: "Оперативные сводки", icon: AlertTriangle },
    { id: "kpis" as const, label: "KPI", icon: BarChart3 },
  ];

  if (loading)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400">
        Загрузка...
      </div>
    );
  if (!data)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-red-400">
        Ошибка загрузки
      </div>
    );

  const { goals, alerts, kpis, quick_stats } = data;

  const fmtMoney = (v: number) => {
    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M ₽`;
    if (v >= 1000) return `${(v / 1000).toFixed(0)}K ₽`;
    return `${v} ₽`;
  };

  return (
    <div className="relative min-h-screen bg-black text-white">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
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
            <Crown className="w-6 h-6" style={{ color: "#CA8A04" }} />
            <h1 className="text-xl font-bold text-white">Кабинет Президента</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-xs text-neutral-400">
              <DollarSign className="w-3 h-3 text-green-400" />
              <span className="text-green-400">
                {fmtMoney(quick_stats?.total_revenue || 0)}
              </span>
              <span className="text-neutral-700 mx-1">|</span>
              <Users className="w-3 h-3 text-blue-400" />
              <span className="text-blue-400">
                {quick_stats?.active_users || 0} активных
              </span>
            </div>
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
          <div className="flex items-center gap-1 mb-4 border-b border-neutral-800/50">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === id ? "border-yellow-600 text-white" : "border-transparent text-neutral-400 hover:text-neutral-200"}`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
            <div className="flex-1" />
            <button
              onClick={loadData}
              className="p-2 rounded-lg hover:bg-neutral-800/50 text-neutral-400 hover:text-white"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          {activeTab !== "overview" && (
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Поиск..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-yellow-900/50 text-sm"
              />
            </div>
          )}

          {/* Overview */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  {
                    label: "Выручка",
                    value: fmtMoney(quick_stats?.total_revenue || 0),
                    icon: DollarSign,
                    color: "#22C55E",
                  },
                  {
                    label: "Бюджет",
                    value: fmtMoney(quick_stats?.total_budget || 0),
                    icon: TrendingUp,
                    color: "#3B82F6",
                  },
                  {
                    label: "Сотрудники",
                    value: `${quick_stats?.active_users || 0}/${quick_stats?.total_users || 0}`,
                    icon: Users,
                    color: "#CA8A04",
                  },
                  {
                    label: "Крит. сводки",
                    value:
                      alerts?.filter((a: any) => a.severity === "critical")
                        .length || 0,
                    icon: AlertTriangle,
                    color: "#EF4444",
                  },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div
                    key={label}
                    className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon className="w-5 h-5" style={{ color }} />
                      <span className="text-xs text-neutral-500">{label}</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{value}</div>
                  </div>
                ))}
              </div>

              {/* Goals Progress */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4" style={{ color: "#CA8A04" }} />
                  Стратегические цели
                </h3>
                <div className="space-y-3">
                  {goals
                    ?.filter((g: any) => g.status !== "completed")
                    .slice(0, 4)
                    .map((g: any) => (
                      <div
                        key={g.id}
                        className="p-3 rounded-lg bg-neutral-900/30"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-white font-medium">
                            {g.title}
                          </span>
                          <span
                            className="text-xs font-mono"
                            style={{ color: STATUS_COLORS[g.priority] }}
                          >
                            {g.progress}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-neutral-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${g.progress}%`,
                              background:
                                g.progress === 100
                                  ? "#22C55E"
                                  : g.progress > 50
                                    ? "#3B82F6"
                                    : "#CA8A04",
                            }}
                          />
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-[10px] text-neutral-500">
                            {g.responsible}
                          </span>
                          <span className="text-[10px] text-neutral-600">
                            {fmtMoney(g.budget || 0)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Critical Alerts */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <AlertTriangle
                    className="w-4 h-4"
                    style={{ color: "#EF4444" }}
                  />
                  Критические сводки
                </h3>
                <div className="space-y-2">
                  {alerts
                    ?.filter(
                      (a: any) =>
                        a.severity === "critical" || a.severity === "warning",
                    )
                    .slice(0, 5)
                    .map((a: any) => (
                      <div
                        key={a.id}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-neutral-900/30"
                      >
                        <div
                          className={`w-2 h-2 rounded-full flex-shrink-0 ${a.severity === "critical" ? "bg-red-500" : "bg-yellow-500"}`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white truncate">
                            {a.title}
                          </div>
                          <div className="text-[10px] text-neutral-500">
                            {a.department} •{" "}
                            {new Date(a.created_at).toLocaleDateString("ru-RU")}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                          style={{
                            color: STATUS_COLORS[a.severity],
                            background: `${STATUS_COLORS[a.severity] || "#737373"}22`,
                          }}
                        >
                          {a.severity}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {/* KPI Chart */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" style={{ color: "#3B82F6" }} />
                  KPI: Факт vs Цель
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart
                    data={
                      kpis?.map((k: any) => ({
                        name: k.name?.slice(0, 12),
                        fact: k.value,
                        target: k.target,
                      })) || []
                    }
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#737373", fontSize: 10 }}
                    />
                    <YAxis tick={{ fill: "#737373", fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171717",
                        border: "1px solid #333",
                      }}
                    />
                    <Bar
                      dataKey="fact"
                      fill="#CA8A04"
                      radius={[4, 4, 0, 0]}
                      name="Факт"
                    />
                    <Bar
                      dataKey="target"
                      fill="#3B82F6"
                      radius={[4, 4, 0, 0]}
                      name="Цель"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Goals */}
          {activeTab === "goals" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {goals
                ?.filter(
                  (g: any) =>
                    !search ||
                    g.title?.toLowerCase().includes(search.toLowerCase()),
                )
                .map((g: any) => (
                  <div
                    key={g.id}
                    className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4"
                    style={{
                      borderTop: `3px solid ${STATUS_COLORS[g.status] || "#737373"}`,
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {g.title}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {g.description}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                        style={{
                          color: STATUS_COLORS[g.status],
                          background: `${STATUS_COLORS[g.status]}22`,
                        }}
                      >
                        {g.status}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-neutral-800 overflow-hidden mb-2">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${g.progress}%`,
                          background:
                            g.progress >= 100
                              ? "#22C55E"
                              : g.progress >= 50
                                ? "#3B82F6"
                                : "#CA8A04",
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-400">
                        Прогресс:{" "}
                        <span className="text-white font-mono">
                          {g.progress}%
                        </span>
                      </span>
                      <span className="text-neutral-400">{g.responsible}</span>
                      <span className="text-neutral-400">
                        {fmtMoney(g.budget || 0)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2 text-[10px] text-neutral-600">
                      <Clock className="w-3 h-3" />
                      <span>
                        {g.start_date
                          ? new Date(g.start_date).toLocaleDateString("ru-RU")
                          : "—"}{" "}
                        →{" "}
                        {g.target_date
                          ? new Date(g.target_date).toLocaleDateString("ru-RU")
                          : "—"}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Alerts */}
          {activeTab === "alerts" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-800/50">
                    {[
                      "Сводка",
                      "Описание",
                      "Тип",
                      "Отдел",
                      "Важность",
                      "Дата",
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-3 py-2 text-left text-[10px] font-semibold text-neutral-500 uppercase"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/20">
                  {alerts
                    ?.filter(
                      (a: any) =>
                        !search ||
                        a.title?.toLowerCase().includes(search.toLowerCase()),
                    )
                    .map((a: any) => (
                      <tr key={a.id} className="hover:bg-neutral-900/30">
                        <td className="px-3 py-2 text-xs text-white max-w-[150px] truncate">
                          {a.title}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400 max-w-[200px] truncate">
                          {a.description}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {a.type}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {a.department}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                            style={{
                              color: STATUS_COLORS[a.severity],
                              background: `${STATUS_COLORS[a.severity]}22`,
                            }}
                          >
                            {a.severity}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-500">
                          {new Date(a.created_at).toLocaleDateString("ru-RU")}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* KPIs */}
          {activeTab === "kpis" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {kpis
                ?.filter(
                  (k: any) =>
                    !search ||
                    k.name?.toLowerCase().includes(search.toLowerCase()),
                )
                .map((k: any) => {
                  const TrendIcon = TREND_ICONS[k.trend] || Minus;
                  const pct =
                    k.target > 0
                      ? Math.min(150, (k.value / k.target) * 100)
                      : 0;
                  const statusColor =
                    pct >= 100 ? "#22C55E" : pct >= 70 ? "#F59E0B" : "#EF4444";
                  return (
                    <div
                      key={k.id}
                      className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs text-neutral-400">
                          {k.name}
                        </span>
                        <div
                          className="flex items-center gap-1"
                          style={{ color: TREND_COLORS[k.trend] }}
                        >
                          <TrendIcon className="w-3 h-3" />
                          <span className="text-[10px]">{k.trend}</span>
                        </div>
                      </div>
                      <div className="text-2xl font-bold text-white mb-1">
                        {k.value}
                        {k.unit}
                      </div>
                      <div className="text-[10px] text-neutral-500 mb-2">
                        Цель: {k.target}
                        {k.unit}
                      </div>
                      <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, background: statusColor }}
                        />
                      </div>
                      <div className="text-[10px] text-neutral-600 mt-1">
                        {k.period}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
