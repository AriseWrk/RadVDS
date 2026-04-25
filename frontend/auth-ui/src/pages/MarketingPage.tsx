import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Megaphone,
  Home,
  TrendingUp,
  Users,
  BarChart3,
  Search,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Target,
  Eye,
  Heart,
  Share2,
  MessageCircle,
  LogOut,
  User,
  Calendar,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Zap,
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
} from "recharts";

const STATUS_COLORS: Record<string, string> = {
  active: "#22C55E",
  planned: "#3B82F6",
  draft: "#737373",
  completed: "#8B5CF6",
  todo: "#6B7280",
  in_progress: "#3B82F6",
  done: "#22C55E",
  new: "#6B7280",
  qualified: "#3B82F6",
  proposal: "#F59E0B",
  negotiation: "#F97316",
  won: "#22C55E",
  lost: "#EF4444",
  published: "#22C55E",
};
const PRIORITY_COLORS: Record<string, string> = {
  critical: "#EF4444",
  high: "#F97316",
  medium: "#F59E0B",
  low: "#22C55E",
};
const CHART_COLORS = [
  "#EF4444",
  "#3B82F6",
  "#F59E0B",
  "#22C55E",
  "#8B5CF6",
  "#EC4899",
];

export function MarketingPage() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "campaigns"
    | "leads"
    | "kanban"
    | "content"
    | "channels"
    | "team"
  >("dashboard");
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
      const res = await api.get("/api/auth/admin/marketing/dashboard", {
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
    { id: "dashboard" as const, label: "Дашборд", icon: BarChart3 },
    { id: "campaigns" as const, label: "Кампании", icon: Megaphone },
    { id: "leads" as const, label: "Лиды", icon: Users },
    { id: "kanban" as const, label: "Kanban", icon: Target },
    { id: "content" as const, label: "Контент", icon: Eye },
    { id: "channels" as const, label: "Каналы", icon: TrendingUp },
    { id: "team" as const, label: "Команда", icon: User },
  ];

  if (loading)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400">
        Загрузка маркетинга...
      </div>
    );
  if (!data)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-red-400">
        Ошибка загрузки
      </div>
    );

  const { stats, campaigns, leads, tasks, content, channels, team } = data;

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
            <Megaphone className="w-6 h-6" style={{ color: "#EC4899" }} />
            <h1 className="text-xl font-bold text-white">Маркетинг</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <DollarSign className="w-3 h-3 text-green-400" />
              <span className="text-green-400">ROI: {stats?.roi || 0}%</span>
              <span className="text-neutral-700">|</span>
              <Users className="w-3 h-3 text-blue-400" />
              <span className="text-blue-400">
                {stats?.total_leads || 0} лидов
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
          <div className="flex items-center gap-1 mb-4 border-b border-neutral-800/50 overflow-x-auto">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === id ? "border-pink-600 text-white" : "border-transparent text-neutral-400 hover:text-neutral-200"}`}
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

          {activeTab !== "dashboard" && (
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Поиск..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-pink-900/50 text-sm"
              />
            </div>
          )}

          {/* Dashboard */}
          {activeTab === "dashboard" && (
            <div className="space-y-4">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  {
                    label: "Бюджет",
                    value: `${((stats?.total_budget || 0) / 1000).toFixed(0)}K ₽`,
                    icon: DollarSign,
                    color: "#3B82F6",
                  },
                  {
                    label: "Потрачено",
                    value: `${((stats?.total_spent || 0) / 1000).toFixed(0)}K ₽`,
                    icon: TrendingUp,
                    color: "#F59E0B",
                  },
                  {
                    label: "Выручка",
                    value: `${((stats?.total_revenue || 0) / 1000000).toFixed(1)}M ₽`,
                    icon: DollarSign,
                    color: "#22C55E",
                  },
                  {
                    label: "ROI",
                    value: `${stats?.roi || 0}%`,
                    icon: ArrowUpRight,
                    color: stats?.roi > 0 ? "#22C55E" : "#EF4444",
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

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Бюджет vs Потрачено по кампаниям
                  </h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart
                      data={
                        campaigns?.map((c: any) => ({
                          name: c.name?.slice(0, 10),
                          budget: c.budget,
                          spent: c.spent,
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
                        dataKey="budget"
                        fill="#3B82F6"
                        radius={[4, 4, 0, 0]}
                        name="Бюджет"
                      />
                      <Bar
                        dataKey="spent"
                        fill="#EC4899"
                        radius={[4, 4, 0, 0]}
                        name="Потрачено"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Лиды по стадиям
                  </h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={
                          leads?.reduce((acc: any[], l: any) => {
                            const s = acc.find((a: any) => a.name === l.stage);
                            if (s) s.value++;
                            else acc.push({ name: l.stage, value: 1 });
                            return acc;
                          }, []) || []
                        }
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        nameKey="name"
                      >
                        {CHART_COLORS.map((c, i) => (
                          <Cell key={i} fill={c} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#171717",
                          border: "1px solid #333",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Team */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" style={{ color: "#EC4899" }} />
                  Команда
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  {team?.map((m: any) => (
                    <div
                      key={m.id}
                      className="p-3 rounded-lg bg-neutral-900/30 text-center"
                    >
                      <div
                        className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center text-white text-sm font-bold"
                        style={{ background: "#EC489933", color: "#EC4899" }}
                      >
                        {m.full_name
                          ?.split(" ")
                          .map((n: string) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div className="text-xs text-white truncate">
                        {m.role}
                      </div>
                      <div className="text-[10px] text-neutral-500">
                        {m.full_name?.split(" ")[0]}
                      </div>
                      <div className="text-[10px] text-neutral-600 mt-1">
                        {m.tasks_completed} задач
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Campaigns */}
          {activeTab === "campaigns" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaigns
                ?.filter(
                  (c: any) =>
                    !search ||
                    c.name?.toLowerCase().includes(search.toLowerCase()),
                )
                .map((c: any) => (
                  <div
                    key={c.id}
                    className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4"
                    style={{
                      borderTop: `3px solid ${STATUS_COLORS[c.status] || "#737373"}`,
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {c.name}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {c.description} • {c.manager}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                        style={{
                          color: STATUS_COLORS[c.status],
                          background: `${STATUS_COLORS[c.status] || "#737373"}22`,
                        }}
                      >
                        {c.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      <div>
                        <div className="text-white font-mono">
                          {((c.budget || 0) / 1000).toFixed(0)}K
                        </div>
                        <div className="text-neutral-600">Бюджет</div>
                      </div>
                      <div>
                        <div className="text-white font-mono">
                          {((c.spent || 0) / 1000).toFixed(0)}K
                        </div>
                        <div className="text-neutral-600">Потрачено</div>
                      </div>
                      <div>
                        <div className="text-blue-400 font-mono">{c.leads}</div>
                        <div className="text-neutral-600">Лиды</div>
                      </div>
                      <div>
                        <div className="text-green-400 font-mono">
                          {((c.revenue || 0) / 1000).toFixed(0)}K
                        </div>
                        <div className="text-neutral-600">Выручка</div>
                      </div>
                    </div>
                    {c.budget > 0 && (
                      <div className="mt-2">
                        <div className="h-1 rounded-full bg-neutral-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${Math.min(100, (c.spent / c.budget) * 100)}%`,
                              background:
                                c.spent / c.budget > 0.9
                                  ? "#EF4444"
                                  : "#EC4899",
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}

          {/* Leads */}
          {activeTab === "leads" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-800/50">
                    {[
                      "Компания",
                      "Контакт",
                      "Источник",
                      "Кампания",
                      "Стадия",
                      "Сумма",
                      "Ответственный",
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
                  {leads
                    ?.filter(
                      (l: any) =>
                        !search ||
                        l.name?.toLowerCase().includes(search.toLowerCase()) ||
                        l.company?.toLowerCase().includes(search.toLowerCase()),
                    )
                    .map((l: any) => (
                      <tr key={l.id} className="hover:bg-neutral-900/30">
                        <td className="px-3 py-2 text-xs text-white">
                          {l.name}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {l.email}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {l.source}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400 truncate max-w-[100px]">
                          {l.campaign}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                            style={{
                              color: STATUS_COLORS[l.stage],
                              background: `${STATUS_COLORS[l.stage] || "#737373"}22`,
                            }}
                          >
                            {l.stage}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-xs text-green-400 font-mono">
                          {((l.value || 0) / 1000).toFixed(0)}K
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {l.assigned_to}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Kanban */}
          {activeTab === "kanban" && (
            <div className="flex gap-4 overflow-x-auto pb-4">
              {[
                { status: "todo", label: "К выполнению", color: "#6B7280" },
                { status: "in_progress", label: "В работе", color: "#3B82F6" },
                { status: "done", label: "Готово", color: "#22C55E" },
              ].map(({ status, label, color }) => (
                <div key={status} className="min-w-[280px] flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ background: color }}
                    />
                    <span className="text-sm font-semibold text-white">
                      {label}
                    </span>
                    <span className="text-xs text-neutral-500">
                      (
                      {tasks?.filter((t: any) => t.status === status).length ||
                        0}
                      )
                    </span>
                  </div>
                  <div className="space-y-2">
                    {tasks
                      ?.filter((t: any) => t.status === status)
                      .filter(
                        (t: any) =>
                          !search ||
                          t.title?.toLowerCase().includes(search.toLowerCase()),
                      )
                      .map((t: any) => (
                        <div
                          key={t.id}
                          className="p-3 rounded-lg bg-neutral-900/30 border border-neutral-800/30"
                        >
                          <div className="text-xs text-white font-medium mb-1">
                            {t.title}
                          </div>
                          <div className="text-[10px] text-neutral-500 mb-2">
                            {t.description}
                          </div>
                          <div className="flex items-center justify-between">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-medium`}
                              style={{
                                color: PRIORITY_COLORS[t.priority],
                                background: `${PRIORITY_COLORS[t.priority]}22`,
                              }}
                            >
                              {t.priority}
                            </span>
                            <span className="text-[10px] text-neutral-500">
                              {t.assignee}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Content */}
          {activeTab === "content" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-800/50">
                    {[
                      "Заголовок",
                      "Тип",
                      "Канал",
                      "Статус",
                      "Автор",
                      "Просмотры",
                      "Лайки",
                      "Репосты",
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
                  {content
                    ?.filter(
                      (c: any) =>
                        !search ||
                        c.title?.toLowerCase().includes(search.toLowerCase()),
                    )
                    .map((c: any) => (
                      <tr key={c.id} className="hover:bg-neutral-900/30">
                        <td className="px-3 py-2 text-xs text-white max-w-[150px] truncate">
                          {c.title}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {c.type}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {c.channel}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                            style={{
                              color: STATUS_COLORS[c.status],
                              background: `${STATUS_COLORS[c.status] || "#737373"}22`,
                            }}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {c.author}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-300 flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {c.views}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-300 flex items-center gap-1">
                          <Heart className="w-3 h-3 text-red-400" />
                          {c.likes}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-300 flex items-center gap-1">
                          <Share2 className="w-3 h-3 text-blue-400" />
                          {c.shares}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Channels */}
          {activeTab === "channels" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {channels
                ?.filter(
                  (ch: any) =>
                    !search ||
                    ch.name?.toLowerCase().includes(search.toLowerCase()),
                )
                .map((ch: any) => (
                  <div
                    key={ch.id}
                    className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {ch.name}
                        </div>
                        <div className="text-xs text-neutral-500">
                          {ch.type} • {ch.notes}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                        style={{
                          color: STATUS_COLORS[ch.status],
                          background: `${STATUS_COLORS[ch.status] || "#737373"}22`,
                        }}
                      >
                        {ch.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      <div>
                        <div className="text-white font-mono">
                          {((ch.budget_monthly || 0) / 1000).toFixed(0)}K
                        </div>
                        <div className="text-neutral-600">Бюджет</div>
                      </div>
                      <div>
                        <div className="text-yellow-400 font-mono">
                          {((ch.spent_monthly || 0) / 1000).toFixed(0)}K
                        </div>
                        <div className="text-neutral-600">Потрачено</div>
                      </div>
                      <div>
                        <div className="text-blue-400 font-mono">
                          {ch.leads}
                        </div>
                        <div className="text-neutral-600">Лиды</div>
                      </div>
                      <div>
                        <div className="text-green-400 font-mono">
                          {ch.roi}x
                        </div>
                        <div className="text-neutral-600">ROI</div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Team */}
          {activeTab === "team" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {team
                ?.filter(
                  (m: any) =>
                    !search ||
                    m.full_name?.toLowerCase().includes(search.toLowerCase()),
                )
                .map((m: any) => (
                  <div
                    key={m.id}
                    className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold"
                        style={{ background: "#EC489933", color: "#EC4899" }}
                      >
                        {m.full_name
                          ?.split(" ")
                          .map((n: string) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {m.full_name}
                        </div>
                        <div className="text-xs text-pink-400">{m.role}</div>
                      </div>
                    </div>
                    <div className="text-xs text-neutral-400 mb-2">
                      {m.specialization}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-500">
                        Статус:{" "}
                        <span style={{ color: STATUS_COLORS[m.status] }}>
                          {m.status}
                        </span>
                      </span>
                      <span className="text-neutral-500">
                        Зада:{" "}
                        <span className="text-white">{m.tasks_completed}</span>
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
