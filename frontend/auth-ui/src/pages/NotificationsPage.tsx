import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Bell,
  Home,
  User,
  LogOut,
  Plus,
  Search,
  X,
  Filter,
  Trash2,
  Check,
  CheckCheck,
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  Info,
  Send,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { WaterFlowBackground } from "../components/WaterFlowBackground";
import { LeftSidebar } from "../components/LeftSidebar";

const TYPE_CONFIG: Record<
  string,
  { color: string; bg: string; icon: any; label: string }
> = {
  info: {
    color: "#3B82F6",
    bg: "rgba(59, 130, 246, 0.15)",
    icon: Info,
    label: "Инфо",
  },
  warning: {
    color: "#F59E0B",
    bg: "rgba(245, 158, 11, 0.15)",
    icon: AlertTriangle,
    label: "Внимание",
  },
  error: {
    color: "#EF4444",
    bg: "rgba(239, 68, 68, 0.15)",
    icon: AlertCircle,
    label: "Ошибка",
  },
  success: {
    color: "#22C55E",
    bg: "rgba(34, 197, 94, 0.15)",
    icon: CheckCircle,
    label: "Успех",
  },
  system: {
    color: "#8B5CF6",
    bg: "rgba(139, 92, 246, 0.15)",
    icon: Bell,
    label: "Система",
  },
};

export function NotificationsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [notifications, setNotifications] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, unread_count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [expandedNotif, setExpandedNotif] = useState<string | null>(null);

  // Sidebar
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Create form
  const [createForm, setCreateForm] = useState({
    user_id: "",
    title: "",
    message: "",
    type: "info",
    category: "system",
  });

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      if (!tokens?.access_token) throw new Error("Не авторизован");

      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
        headers: { "Content-Type": "application/json" },
      });

      api.interceptors.response.use(
        (r) => r,
        async (err) => {
          if (err.response?.status === 401 && !err.config._retry) {
            err.config._retry = true;
            try {
              await useAuthStore.getState().refreshToken();
              const newTokens = useAuthStore.getState().tokens;
              if (newTokens?.access_token) {
                err.config.headers.Authorization = `Bearer ${newTokens.access_token}`;
                return api(err.config);
              }
            } catch {}
          }
          return Promise.reject(err);
        },
      );

      const params: any = { page: 1, page_size: 100 };
      if (typeFilter) params.type_filter = typeFilter;
      if (search) params.search = search;

      const [notifRes, usersRes] = await Promise.all([
        api.get("/api/auth/admin/notifications", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
          params,
        }),
        api.get("/api/auth/admin/users?page=1&page_size=100", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        }),
      ]);

      setNotifications(notifRes.data.notifications);
      setStats({
        total: notifRes.data.total,
        unread_count: notifRes.data.unread_count,
      });
      setUsers(usersRes.data.users || []);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Ошибка загрузки");
    } finally {
      setLoading(false);
    }
  }, [tokens, typeFilter, search]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.user_id || !createForm.title || !createForm.message) return;

    try {
      if (!tokens?.access_token) throw new Error("Не авторизован");
      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
        headers: { "Content-Type": "application/json" },
      });
      await api.post("/api/auth/admin/notifications", createForm, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      setSuccess("Уведомление создано");
      setShowCreate(false);
      setCreateForm({
        user_id: "",
        title: "",
        message: "",
        type: "info",
        category: "system",
      });
      loadNotifications();
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      if (!tokens?.access_token) return;
      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
      });
      await api.put(`/api/auth/admin/notifications/${id}/read`, null, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      loadNotifications();
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      if (!tokens?.access_token) return;
      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
      });
      await api.post("/api/auth/admin/notifications/mark-all-read", null, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      loadNotifications();
    } catch {}
  };

  const handleDelete = async (id: string) => {
    try {
      if (!tokens?.access_token) return;
      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
      });
      await api.delete(`/api/auth/admin/notifications/${id}`, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      loadNotifications();
    } catch {}
  };

  const handleClearAll = async () => {
    try {
      if (!tokens?.access_token) return;
      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
      });
      await api.delete("/api/auth/admin/notifications", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
        params: { read_only: false },
      });
      loadNotifications();
    } catch {}
  };

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return "Только что";
    if (mins < 60) return `${mins} мин. назад`;
    if (hours < 24) return `${hours} ч. назад`;
    return d.toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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
            <Bell className="w-6 h-6" style={{ color: "#F59E0B" }} />
            <h1 className="text-xl font-bold text-white">Уведомления</h1>
            {stats.unread_count > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-600 text-white">
                {stats.unread_count} новых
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
          {/* Alerts */}
          {error && (
            <div className="p-4 rounded-lg border border-red-900/40 bg-red-950/30 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <span className="text-red-200 text-sm flex-1">{error}</span>
              <button onClick={() => setError(null)}>
                <X className="w-4 h-4 text-red-400" />
              </button>
            </div>
          )}
          {success && (
            <div className="p-4 rounded-lg border border-green-900/40 bg-green-950/30 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <span className="text-green-200 text-sm flex-1">{success}</span>
              <button onClick={() => setSuccess(null)}>
                <X className="w-4 h-4 text-green-400" />
              </button>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setShowCreate(!showCreate)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium text-sm"
              style={{ background: "#B91C1C" }}
            >
              <Plus className="w-4 h-4" /> Создать
            </button>
            {stats.unread_count > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-neutral-900/50 border border-neutral-800 text-neutral-300 hover:text-white"
              >
                <CheckCheck className="w-4 h-4" /> Прочитать все (
                {stats.unread_count})
              </button>
            )}
            <button
              onClick={handleClearAll}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm bg-neutral-900/50 border border-neutral-800 text-neutral-300 hover:text-red-400"
            >
              <Trash2 className="w-4 h-4" /> Очистить
            </button>
            <div className="flex-1" />
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-neutral-500" />
              {Object.entries(TYPE_CONFIG).map(([key, cfg]) => {
                const Icon = cfg.icon;
                return (
                  <button
                    key={key}
                    onClick={() =>
                      setTypeFilter(typeFilter === key ? null : key)
                    }
                    className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-all ${typeFilter === key ? "text-white ring-1 ring-white/20" : "text-neutral-500 hover:text-neutral-300"}`}
                    style={
                      typeFilter === key
                        ? { background: cfg.bg, color: cfg.color }
                        : undefined
                    }
                  >
                    <Icon className="w-3 h-3" />
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Create Form */}
          {showCreate && (
            <form
              onSubmit={handleCreate}
              className="p-4 bg-neutral-950/60 border border-neutral-800/50 rounded-xl space-y-3"
            >
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Send className="w-4 h-4" />
                Новое уведомление
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">
                    Пользователь *
                  </label>
                  <select
                    value={createForm.user_id}
                    onChange={(e) =>
                      setCreateForm((p) => ({ ...p, user_id: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-amber-900/50"
                    required
                  >
                    <option value="">Выберите...</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.full_name || u.username} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">
                    Тип
                  </label>
                  <select
                    value={createForm.type}
                    onChange={(e) =>
                      setCreateForm((p) => ({ ...p, type: e.target.value }))
                    }
                    className="w-full px-3 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none"
                  >
                    {Object.entries(TYPE_CONFIG).map(([k, c]) => (
                      <option key={k} value={k}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <input
                type="text"
                placeholder="Заголовок *"
                value={createForm.title}
                onChange={(e) =>
                  setCreateForm((p) => ({ ...p, title: e.target.value }))
                }
                className="w-full px-3 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-amber-900/50"
                required
              />
              <textarea
                placeholder="Сообщение *"
                value={createForm.message}
                onChange={(e) =>
                  setCreateForm((p) => ({ ...p, message: e.target.value }))
                }
                rows={3}
                className="w-full px-3 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-amber-900/50 resize-none"
                required
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded text-neutral-300 hover:text-white text-sm"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded text-white text-sm font-medium"
                  style={{ background: "#B91C1C" }}
                >
                  Отправить
                </button>
              </div>
            </form>
          )}

          {/* Notification List */}
          <div className="space-y-2">
            {loading ? (
              <div className="text-center text-neutral-500 py-12">
                Загрузка...
              </div>
            ) : notifications.length === 0 ? (
              <div className="text-center text-neutral-600 py-12 flex flex-col items-center gap-2">
                <Bell className="w-8 h-8 opacity-50" />
                <span>Нет уведомлений</span>
              </div>
            ) : (
              notifications.map((notif) => {
                const cfg = TYPE_CONFIG[notif.type] || TYPE_CONFIG.info;
                const Icon = cfg.icon;
                const isExpanded = expandedNotif === notif.id;
                return (
                  <div
                    key={notif.id}
                    className={`p-3 rounded-lg border transition-all ${notif.is_read ? "bg-neutral-950/30 border-neutral-800/30" : "bg-neutral-950/60 border-neutral-800/50"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: cfg.bg }}
                      >
                        <Icon
                          className="w-4 h-4"
                          style={{ color: cfg.color }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4
                            className={`text-sm font-medium ${notif.is_read ? "text-neutral-400" : "text-white"}`}
                          >
                            {notif.title}
                          </h4>
                          {!notif.is_read && (
                            <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                          )}
                        </div>
                        <p
                          className={`text-xs mt-0.5 ${isExpanded ? "text-neutral-300" : "text-neutral-500"} ${!isExpanded ? "line-clamp-1" : ""}`}
                        >
                          {notif.message}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5 text-[10px] text-neutral-600">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTime(notif.created_at)}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-neutral-900 text-neutral-500">
                            {cfg.label}
                          </span>
                          {notif.category && <span>{notif.category}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() =>
                            setExpandedNotif(isExpanded ? null : notif.id)
                          }
                          className="p-1 rounded hover:bg-neutral-800/50 text-neutral-500 hover:text-white"
                          title={isExpanded ? "Свернуть" : "Развернуть"}
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                        {!notif.is_read && (
                          <button
                            onClick={() => handleMarkRead(notif.id)}
                            className="p-1 rounded hover:bg-green-950/30 text-neutral-500 hover:text-green-400"
                            title="Прочитать"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(notif.id)}
                          className="p-1 rounded hover:bg-red-950/30 text-neutral-500 hover:text-red-400"
                          title="Удалить"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
