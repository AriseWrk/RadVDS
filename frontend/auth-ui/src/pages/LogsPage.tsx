import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Terminal,
  Home,
  User,
  LogOut,
  Filter,
  Search,
  Trash2,
  RefreshCw,
  ChevronDown,
  X,
  AlertCircle,
  CheckCircle,
  AlertTriangle,
  Info,
  Shield,
  Users,
  ShieldCheck,
  Download,
  Pause,
  Play,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { WaterFlowBackground } from "../components/WaterFlowBackground";
import { LeftSidebar } from "../components/LeftSidebar";

interface LogEntry {
  id: string;
  timestamp: string;
  level: string;
  category: string;
  message: string;
  source: string;
  user?: string;
}

const LEVEL_CONFIG: Record<
  string,
  { color: string; bg: string; icon: any; label: string }
> = {
  error: {
    color: "#EF4444",
    bg: "rgba(239, 68, 68, 0.15)",
    icon: AlertCircle,
    label: "ERROR",
  },
  warning: {
    color: "#F59E0B",
    bg: "rgba(245, 158, 11, 0.15)",
    icon: AlertTriangle,
    label: "WARN",
  },
  info: {
    color: "#3B82F6",
    bg: "rgba(59, 130, 246, 0.15)",
    icon: Info,
    label: "INFO",
  },
  success: {
    color: "#22C55E",
    bg: "rgba(34, 197, 94, 0.15)",
    icon: CheckCircle,
    label: "OK",
  },
  auth: {
    color: "#A855F7",
    bg: "rgba(168, 85, 247, 0.15)",
    icon: Shield,
    label: "AUTH",
  },
};

const CATEGORY_CONFIG: Record<string, { icon: any; label: string }> = {
  auth: { icon: Shield, label: "Auth" },
  user: { icon: Users, label: "Users" },
  role: { icon: ShieldCheck, label: "Roles" },
  system: { icon: Terminal, label: "System" },
  api: { icon: Terminal, label: "API" },
};

export function LogsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const consoleRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  const loadLogs = useCallback(async () => {
    try {
      if (!tokens?.access_token) return;

      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
        headers: { "Content-Type": "application/json" },
      });

      const params: any = { limit: 200 };
      if (levelFilter) params.level = levelFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (search) params.search = search;

      const [logsRes, statsRes] = await Promise.all([
        api.get("/api/auth/admin/logs", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
          params,
        }),
        api.get("/api/auth/admin/logs/stats", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        }),
      ]);

      setLogs(logsRes.data.logs.reverse()); // Oldest first for console view
      setStats(statsRes.data);
    } catch (err: any) {
      console.error("Failed to load logs:", err);
    } finally {
      setLoading(false);
    }
  }, [tokens, levelFilter, categoryFilter, search]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(loadLogs, 3000);
    return () => clearInterval(interval);
  }, [loadLogs, autoRefresh]);

  useEffect(() => {
    if (autoScroll && consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleClearLogs = async () => {
    try {
      if (!tokens?.access_token) return;
      const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
      });
      await api.delete("/api/auth/admin/logs", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      loadLogs();
    } catch (err) {
      console.error("Failed to clear logs:", err);
    }
  };

  const handleExport = () => {
    const text = logs
      .map((l) => {
        const time = new Date(l.timestamp).toLocaleTimeString("ru-RU");
        return `[${time}] [${l.level.toUpperCase()}] [${l.category}] ${l.message}${l.user ? ` (by: ${l.user})` : ""}`;
      })
      .join("\n");

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `logs-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (ts: string) => {
    const d = new Date(ts);
    return d.toLocaleTimeString("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const filteredCount = logs.length;
  const errorCount = stats?.by_level?.error || 0;
  const warnCount = stats?.by_level?.warning || 0;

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
            <Terminal className="w-6 h-6" style={{ color: "#22C55E" }} />
            <h1 className="text-xl font-bold text-white">Системные логи</h1>
            {stats && (
              <span className="text-xs text-neutral-500">
                {stats.total} записей • {stats.last_hour} за час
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
        <main className="p-4 relative z-10 h-[calc(100vh-64px)] flex flex-col">
          {/* Stats Bar */}
          {stats && (
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              {[
                {
                  level: null,
                  label: "Все",
                  count: stats.total,
                  color: "#737373",
                },
                {
                  level: "error",
                  label: "Ошибки",
                  count: stats.by_level?.error || 0,
                  color: "#EF4444",
                },
                {
                  level: "warning",
                  label: "Предупр.",
                  count: stats.by_level?.warning || 0,
                  color: "#F59E0B",
                },
                {
                  level: "info",
                  label: "Инфо",
                  count: stats.by_level?.info || 0,
                  color: "#3B82F6",
                },
                {
                  level: "success",
                  label: "Успех",
                  count: stats.by_level?.success || 0,
                  color: "#22C55E",
                },
                {
                  level: "auth",
                  label: "Auth",
                  count: stats.by_level?.auth || 0,
                  color: "#A855F7",
                },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => setLevelFilter(item.level)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    levelFilter === item.level
                      ? "ring-1 ring-white/20"
                      : "opacity-60 hover:opacity-100"
                  }`}
                  style={{ background: `${item.color}22`, color: item.color }}
                >
                  {item.label}: {item.count}
                </button>
              ))}

              <div className="flex-1" />

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className="p-1.5 rounded-lg hover:bg-neutral-800/50 text-neutral-400 hover:text-white transition-colors"
                  title={autoRefresh ? "Остановить" : "Запустить"}
                >
                  {autoRefresh ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="p-1.5 rounded-lg hover:bg-neutral-800/50 text-neutral-400 hover:text-white transition-colors"
                  title="Фильтры"
                >
                  <Filter className="w-4 h-4" />
                </button>
                <button
                  onClick={handleExport}
                  className="p-1.5 rounded-lg hover:bg-neutral-800/50 text-neutral-400 hover:text-white transition-colors"
                  title="Экспорт"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={handleClearLogs}
                  className="p-1.5 rounded-lg hover:bg-red-950/30 text-neutral-400 hover:text-red-400 transition-colors"
                  title="Очистить"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Filters Panel */}
          {showFilters && (
            <div className="mb-3 p-3 bg-neutral-950/60 border border-neutral-800/50 rounded-lg flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-neutral-500" />
                <input
                  type="text"
                  placeholder="Поиск по сообщению или пользователю..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-white placeholder-neutral-500 focus:outline-none"
                />
                {search && (
                  <button onClick={() => setSearch("")}>
                    <X className="w-3 h-3 text-neutral-500 hover:text-white" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-500">Категория:</span>
                {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => {
                  const Icon = cfg.icon;
                  return (
                    <button
                      key={key}
                      onClick={() =>
                        setCategoryFilter(categoryFilter === key ? null : key)
                      }
                      className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-all ${
                        categoryFilter === key
                          ? "bg-neutral-800 text-white"
                          : "text-neutral-500 hover:text-neutral-300"
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
              {(levelFilter || categoryFilter || search) && (
                <button
                  onClick={() => {
                    setLevelFilter(null);
                    setCategoryFilter(null);
                    setSearch("");
                  }}
                  className="text-xs text-neutral-500 hover:text-white flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  Сбросить
                </button>
              )}
            </div>
          )}

          {/* Console */}
          <div
            ref={consoleRef}
            className="flex-1 bg-neutral-950/80 backdrop-blur-xl border border-neutral-800/50 rounded-xl overflow-hidden flex flex-col"
          >
            {/* Console Header */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-800/50 bg-neutral-950/90">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                </div>
                <span className="text-xs text-neutral-500 font-mono ml-2">
                  admin@ariselit:~$ logs --tail -f
                </span>
              </div>
              <div className="flex items-center gap-2">
                {errorCount > 0 && (
                  <span className="flex items-center gap-1 text-xs text-red-400">
                    <AlertCircle className="w-3 h-3" /> {errorCount}
                  </span>
                )}
                {warnCount > 0 && (
                  <span className="flex items-center gap-1 text-xs text-yellow-400">
                    <AlertTriangle className="w-3 h-3" /> {warnCount}
                  </span>
                )}
                <button
                  onClick={() => setAutoScroll(!autoScroll)}
                  className={`text-xs px-2 py-0.5 rounded ${autoScroll ? "text-green-400 bg-green-950/30" : "text-neutral-500"}`}
                >
                  Auto-scroll
                </button>
                <button
                  onClick={loadLogs}
                  className="p-1 hover:bg-neutral-800/50 rounded text-neutral-500 hover:text-white transition-colors"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${loading ? "animate-spin" : ""}`}
                  />
                </button>
              </div>
            </div>

            {/* Log Lines */}
            <div className="flex-1 overflow-y-auto font-mono text-xs p-3 space-y-0.5">
              {loading ? (
                <div className="text-neutral-500">Загрузка логов...</div>
              ) : logs.length === 0 ? (
                <div className="text-neutral-600 flex items-center gap-2">
                  <Terminal className="w-4 h-4" />
                  Нет записей. Логи начнут появляться после действий в системе.
                </div>
              ) : (
                logs.map((log) => {
                  const levelCfg = LEVEL_CONFIG[log.level] || LEVEL_CONFIG.info;
                  const catCfg =
                    CATEGORY_CONFIG[log.category] || CATEGORY_CONFIG.system;
                  const LevelIcon = levelCfg.icon;
                  const CatIcon = catCfg.icon;

                  return (
                    <div
                      key={log.id}
                      className="flex items-start gap-2 py-1 px-2 rounded hover:bg-neutral-900/50 transition-colors group"
                      style={{
                        background:
                          log.level === "error"
                            ? "rgba(239, 68, 68, 0.05)"
                            : undefined,
                      }}
                    >
                      <span className="text-neutral-600 flex-shrink-0 w-[85px]">
                        {formatTime(log.timestamp)}
                      </span>
                      <span
                        className="flex items-center gap-1 flex-shrink-0 w-[65px] px-1.5 py-0.5 rounded text-[10px] font-bold"
                        style={{
                          color: levelCfg.color,
                          background: levelCfg.bg,
                        }}
                      >
                        <LevelIcon className="w-3 h-3" />
                        {levelCfg.label}
                      </span>
                      <span className="flex items-center gap-1 flex-shrink-0 w-[70px] text-neutral-500 text-[10px]">
                        <CatIcon className="w-3 h-3" />
                        {catCfg.label}
                      </span>
                      <span className="flex-1 text-neutral-300 break-all">
                        {log.message}
                      </span>
                      {log.user && (
                        <span className="flex-shrink-0 text-neutral-600 text-[10px] group-hover:text-neutral-400">
                          @{log.user}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Console Footer */}
            <div className="flex items-center justify-between px-4 py-1.5 border-t border-neutral-800/50 bg-neutral-950/90">
              <span className="text-[10px] text-neutral-600">
                {filteredCount} записей •{" "}
                {autoRefresh ? "авто-обновление 3с" : "пауза"}
              </span>
              <span className="text-[10px] text-neutral-600 font-mono">
                AriseLit v1.0.0
              </span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
