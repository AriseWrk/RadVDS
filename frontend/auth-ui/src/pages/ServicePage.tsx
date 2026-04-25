import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Heart,
  Home,
  Users,
  ClipboardList,
  Search,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
  Star,
  LogOut,
  User,
  Eye,
  ChevronDown,
  ChevronRight,
  Clock,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { WaterFlowBackground } from "../components/WaterFlowBackground";
import { LeftSidebar } from "../components/LeftSidebar";

const STATUS_COLORS: Record<string, string> = {
  available: "#22C55E",
  busy: "#F59E0B",
  off_duty: "#737373",
  open: "#EF4444",
  in_progress: "#3B82F6",
  scheduled: "#8B5CF6",
  completed: "#22C55E",
};
const PRIORITY_COLORS: Record<string, string> = {
  critical: "#EF4444",
  high: "#F97316",
  medium: "#F59E0B",
  low: "#22C55E",
};

export function ServicePage() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [activeTab, setActiveTab] = useState<"dashboard" | "staff" | "tasks">(
    "dashboard",
  );
  const [staff, setStaff] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const apiCall = useCallback(
    async (path: string) => {
      if (!tokens?.access_token) return null;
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
        const res = await api.get(path, {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        });
        return res.data;
      } catch {
        return null;
      }
    },
    [tokens],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    const [s, t, st] = await Promise.all([
      apiCall("/api/auth/admin/service/staff"),
      apiCall("/api/auth/admin/service/tasks"),
      apiCall("/api/auth/admin/service/stats"),
    ]);
    if (s) setStaff(s);
    if (t) setTasks(t);
    if (st) setStats(st);
    setLoading(false);
  }, [apiCall]);

  useEffect(() => {
    loadData();
  }, [loadData]);
  useEffect(() => {
    const iv = setInterval(loadData, 15000);
    return () => clearInterval(iv);
  }, [loadData]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const tabs = [
    { id: "dashboard" as const, label: "Обзор", icon: Heart },
    { id: "staff" as const, label: "Сотрудницы", icon: Users },
    { id: "tasks" as const, label: "Заявки", icon: ClipboardList },
  ];

  if (loading && !staff.length)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400">
        Загрузка...
      </div>
    );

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
            <Heart className="w-6 h-6" style={{ color: "#EC4899" }} />
            <h1 className="text-xl font-bold text-white">Сервисная служба</h1>
          </div>
          <div className="flex items-center gap-4">
            {stats && (
              <div className="flex items-center gap-1 text-xs text-neutral-400">
                <ClipboardList className="w-3 h-3" />
                <span className="text-blue-400">
                  {stats.open_tasks} активных
                </span>
                <span className="text-neutral-700 mx-1">|</span>
                <Users className="w-3 h-3" />
                <span className="text-green-400">
                  {stats.staff_available} свободны
                </span>
              </div>
            )}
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
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === id ? "border-pink-600 text-white" : "border-transparent text-neutral-400 hover:text-neutral-200"}`}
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  {
                    label: "Всего заявок",
                    value: stats?.total_tasks || 0,
                    icon: ClipboardList,
                    color: "#3B82F6",
                  },
                  {
                    label: "Активных",
                    value: stats?.open_tasks || 0,
                    icon: AlertCircle,
                    color: "#F59E0B",
                  },
                  {
                    label: "Завершено",
                    value: stats?.completed_tasks || 0,
                    icon: CheckCircle,
                    color: "#22C55E",
                  },
                  {
                    label: "Свободны",
                    value: `${stats?.staff_available || 0}/${staff.length}`,
                    icon: Users,
                    color: "#EC4899",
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

              {/* Staff on duty */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4" style={{ color: "#22C55E" }} />
                  На смене
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {staff
                    .filter((s) => s.status !== "off_duty")
                    .map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center gap-3 p-3 rounded-lg bg-neutral-900/30"
                      >
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                          style={{
                            background:
                              s.status === "available"
                                ? "#22C55E33"
                                : "#F59E0B33",
                            color:
                              s.status === "available" ? "#22C55E" : "#F59E0B",
                          }}
                        >
                          {s.full_name
                            .split(" ")
                            .map((n: string) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-white truncate">
                            {s.full_name}
                          </div>
                          <div className="text-[10px] text-neutral-500">
                            {s.position}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-400" />
                          <span className="text-xs text-white">{s.rating}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Recent tasks */}
              <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <ClipboardList
                    className="w-4 h-4"
                    style={{ color: "#3B82F6" }}
                  />
                  Последние заявки
                </h3>
                <div className="space-y-2">
                  {tasks.slice(0, 5).map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-neutral-900/30"
                    >
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{
                          background: PRIORITY_COLORS[t.priority] || "#737373",
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-white truncate">
                          {t.title}
                        </div>
                        <div className="text-[10px] text-neutral-500">
                          {t.location} • {t.assigned_to}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                        style={{
                          color: PRIORITY_COLORS[t.priority],
                          background: `${PRIORITY_COLORS[t.priority] || "#737373"}22`,
                        }}
                      >
                        {t.priority}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                        style={{
                          color: STATUS_COLORS[t.status],
                          background: `${STATUS_COLORS[t.status] || "#737373"}22`,
                        }}
                      >
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Staff */}
          {activeTab === "staff" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {staff
                .filter(
                  (s) =>
                    !search ||
                    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
                    s.position?.toLowerCase().includes(search.toLowerCase()),
                )
                .map((s) => (
                  <div
                    key={s.id}
                    className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl p-4"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold"
                        style={{
                          background:
                            s.status === "available"
                              ? "#22C55E33"
                              : s.status === "busy"
                                ? "#F59E0B33"
                                : "#73737333",
                          color: STATUS_COLORS[s.status],
                        }}
                      >
                        {s.full_name
                          .split(" ")
                          .map((n: string) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {s.full_name}
                        </div>
                        <div className="text-xs text-neutral-400">
                          {s.position}
                        </div>
                      </div>
                      <div className="ml-auto">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                          style={{
                            color: STATUS_COLORS[s.status],
                            background: `${STATUS_COLORS[s.status]}22`,
                          }}
                        >
                          {s.status}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1 text-xs text-neutral-400">
                      {s.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3 h-3" />
                          {s.phone}
                        </div>
                      )}
                      {s.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3 h-3" />
                          {s.email}
                        </div>
                      )}
                      {s.zone && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3 h-3" />
                          {s.zone}
                        </div>
                      )}
                    </div>
                    <div className="mt-3 pt-3 border-t border-neutral-800/30 flex items-center justify-between text-xs">
                      <span className="text-neutral-500">
                        {s.specialization}
                      </span>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-400" />
                        <span className="text-white">{s.rating}</span>
                        <span className="text-neutral-600">
                          ({s.tasks_completed}/{s.tasks_total})
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Tasks */}
          {activeTab === "tasks" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-800/50">
                    {[
                      "№",
                      "Заголовок",
                      "Тип",
                      "Приоритет",
                      "От кого",
                      "Исполнитель",
                      "Место",
                      "Статус",
                      "",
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
                  {tasks
                    .filter(
                      (t) =>
                        !search ||
                        t.title.toLowerCase().includes(search.toLowerCase()) ||
                        t.task_number
                          .toLowerCase()
                          .includes(search.toLowerCase()),
                    )
                    .map((t) => (
                      <tr key={t.id} className="hover:bg-neutral-900/30">
                        <td className="px-3 py-2 font-mono text-xs text-white">
                          {t.task_number}
                        </td>
                        <td className="px-3 py-2 text-xs text-white max-w-[150px] truncate">
                          {t.title}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {t.type}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                            style={{
                              color: PRIORITY_COLORS[t.priority],
                              background: `${PRIORITY_COLORS[t.priority] || "#737373"}22`,
                            }}
                          >
                            {t.priority}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {t.requested_by || "—"}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-300">
                          {t.assigned_to || "—"}
                        </td>
                        <td className="px-3 py-2 text-xs text-neutral-400">
                          {t.location || "—"}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-medium`}
                            style={{
                              color: STATUS_COLORS[t.status],
                              background: `${STATUS_COLORS[t.status] || "#737373"}22`,
                            }}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <button
                            onClick={() => {}}
                            className="text-neutral-500 hover:text-white"
                          >
                            <Eye className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
