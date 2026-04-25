import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Globe,
  Home,
  User,
  LogOut,
  Server,
  Database,
  Zap,
  Shield,
  Monitor,
  Users,
  Activity,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  Wifi,
  WifiOff,
  Link,
  Layers,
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
  LineChart,
  Line,
  Area,
} from "recharts";

const NODE_COLORS: Record<string, string> = {
  client: "#3B82F6",
  proxy: "#06B6D4",
  gateway: "#8B5CF6",
  service: "#22C55E",
  database: "#F59E0B",
  cache: "#EF4444",
};

const NODE_ICONS: Record<string, any> = {
  monitor: Monitor,
  globe: Globe,
  server: Server,
  shield: Shield,
  users: Users,
  database: Database,
  zap: Zap,
};

export function NetworkPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [status, setStatus] = useState<any>(null);
  const [topology, setTopology] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [latencyHistory, setLatencyHistory] = useState<any[]>([]);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const loadData = useCallback(async () => {
    try {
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

      const [statusRes, topoRes] = await Promise.all([
        api.get("/api/auth/admin/network/status", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        }),
        api.get("/api/auth/admin/network/topology", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        }),
      ]);

      setStatus(statusRes.data);
      setTopology(topoRes.data);
      setError(null);

      // Track latency over time
      setLatencyHistory((prev) => {
        const newEntry = {
          time: new Date().toLocaleTimeString("ru-RU", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }),
          ...Object.fromEntries(
            Object.entries(statusRes.data.services).map(
              ([name, s]: [string, any]) => [name, s.latency_ms || 0],
            ),
          ),
        };
        const updated = [...prev, newEntry];
        return updated.slice(-20); // Keep last 20
      });
    } catch (err: any) {
      const msg =
        err.response?.data?.detail ||
        err.message ||
        "Ошибка загрузки данных сети";
      setError(msg);
      console.error("Failed to load network data:", err);
    } finally {
      setLoading(false);
    }
  }, [tokens]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const onlineCount = status
    ? Object.values(status.services).filter((s: any) => s.status === "online")
        .length
    : 0;
  const totalServices = status ? Object.keys(status.services).length : 0;

  if (loading && !status) {
    return (
      <div className="relative min-h-screen bg-black overflow-hidden flex items-center justify-center">
        <WaterFlowBackground />
        <div className="text-neutral-400 text-xl">
          Загрузка сетевых данных...
        </div>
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
            <Globe className="w-6 h-6" style={{ color: "#06B6D4" }} />
            <h1 className="text-xl font-bold text-white">Сеть</h1>
            {status && (
              <span className="text-xs text-neutral-500">
                {onlineCount}/{totalServices} сервисов онлайн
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
                  Проверьте, что auth-сервис запущен и вы вошли как Developer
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

          {/* Service Status Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {status &&
              Object.entries(status.services).map(
                ([name, svc]: [string, any]) => {
                  const isOnline = svc.status === "online";
                  const Icon = isOnline ? CheckCircle : AlertCircle;
                  return (
                    <div
                      key={name}
                      className={`bg-neutral-950/60 backdrop-blur-xl border rounded-xl p-4 transition-all ${isOnline ? "border-neutral-800/50" : "border-red-900/50"}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Icon
                            className="w-5 h-5"
                            style={{ color: isOnline ? "#22C55E" : "#EF4444" }}
                          />
                          <span className="text-sm font-medium text-white">
                            {name}
                          </span>
                        </div>
                        <div
                          className={`w-2 h-2 rounded-full ${isOnline ? "bg-green-500 animate-pulse" : "bg-red-500"}`}
                        />
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Статус</span>
                          <span
                            style={{ color: isOnline ? "#22C55E" : "#EF4444" }}
                          >
                            {isOnline ? "Онлайн" : "Оффлайн"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Latency</span>
                          <span className="text-white font-mono">
                            {svc.latency_ms?.toFixed(1) || "—"} ms
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Порт</span>
                          <span className="text-white font-mono">
                            {svc.port}
                          </span>
                        </div>
                        {svc.connections !== undefined && (
                          <div className="flex justify-between">
                            <span className="text-neutral-500">
                              Подключения
                            </span>
                            <span className="text-cyan-400">
                              {svc.connections}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                },
              )}
          </div>

          {/* Latency Chart */}
          {latencyHistory.length > 1 && (
            <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5" style={{ color: "#06B6D4" }} />
                Latency сервисов (последние 20 измерений)
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={latencyHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis
                    dataKey="time"
                    tick={{ fill: "#737373", fontSize: 9 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis
                    tick={{ fill: "#737373", fontSize: 10 }}
                    label={{
                      value: "ms",
                      angle: -90,
                      position: "insideLeft",
                      fill: "#737373",
                      fontSize: 10,
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#171717",
                      border: "1px solid #333",
                      borderRadius: "8px",
                    }}
                  />
                  {status &&
                    Object.keys(status.services).map((svc, i) => (
                      <Line
                        key={svc}
                        type="monotone"
                        dataKey={svc}
                        stroke={
                          ["#06B6D4", "#22C55E", "#F59E0B", "#EF4444"][i % 4]
                        }
                        strokeWidth={2}
                        dot={false}
                        name={svc}
                      />
                    ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Network Topology */}
          {topology && (
            <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5" style={{ color: "#8B5CF6" }} />
                Топология сети
              </h3>

              {/* Nodes */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-neutral-400 mb-3">
                  Узлы сети
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {topology.nodes.map((node: any) => {
                    const IconComp = NODE_ICONS[node.icon] || Server;
                    const color = NODE_COLORS[node.type] || "#737373";
                    const isPlanned = node.status === "planned";
                    return (
                      <div
                        key={node.id}
                        className={`p-3 rounded-lg border transition-all ${isPlanned ? "border-neutral-800/30 opacity-50" : "border-neutral-800/50"}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ background: `${color}22` }}
                          >
                            <IconComp className="w-4 h-4" style={{ color }} />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-white">
                              {node.label}
                            </div>
                            <div className="text-[10px] text-neutral-500 uppercase">
                              {node.type}
                            </div>
                          </div>
                        </div>
                        {isPlanned && (
                          <span className="text-[10px] text-neutral-600">
                            В разработке
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Connections */}
              <div>
                <h4 className="text-sm font-medium text-neutral-400 mb-3">
                  Подключения
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                  {topology.edges.map((edge: any, i: number) => {
                    const fromNode = topology.nodes.find(
                      (n: any) => n.id === edge.from,
                    );
                    const toNode = topology.nodes.find(
                      (n: any) => n.id === edge.to,
                    );
                    const isActive = edge.status === "active";
                    return (
                      <div
                        key={i}
                        className={`flex items-center gap-2 p-2 rounded-lg border ${isActive ? "border-neutral-800/30" : "border-neutral-800/10 opacity-40"}`}
                      >
                        <div
                          className="w-6 h-6 rounded flex items-center justify-center"
                          style={{
                            background: `${NODE_COLORS[fromNode?.type] || "#737373"}33`,
                          }}
                        >
                          {React.createElement(
                            NODE_ICONS[fromNode?.icon] || Server,
                            {
                              className: "w-3 h-3",
                              style: {
                                color: NODE_COLORS[fromNode?.type] || "#737373",
                              },
                            },
                          )}
                        </div>
                        <span className="text-xs text-neutral-400 flex-1 truncate">
                          {fromNode?.label}
                        </span>
                        <div className="flex items-center gap-1 text-neutral-600">
                          <ArrowRight className="w-3 h-3" />
                          <Link className="w-3 h-3" />
                        </div>
                        <span className="text-xs text-neutral-400 flex-1 truncate text-right">
                          {toNode?.label}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-600">
                          {edge.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Refresh */}
          <div className="flex justify-center">
            <button
              onClick={loadData}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800/50 transition-colors text-sm"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
              Обновить
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
