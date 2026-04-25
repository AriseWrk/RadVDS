import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Cpu,
  HardDrive as Memory,
  HardDrive,
  Wifi,
  Clock,
  Activity,
  Server,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";

const ProgressBar = ({
  value,
  max = 100,
  color = "#B91C1C",
  label,
  icon: Icon,
}: any) => {
  const pct = Math.min(100, (value / max) * 100);
  const statusColor = pct > 90 ? "#EF4444" : pct > 70 ? "#F59E0B" : color;
  const StatusIcon = pct > 90 ? AlertTriangle : CheckCircle;
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <Icon className="w-3 h-3 text-neutral-500" />
          <span className="text-xs text-neutral-400">{label}</span>
        </div>
        <div className="flex items-center gap-1">
          <StatusIcon className="w-3 h-3" style={{ color: statusColor }} />
          <span className="text-xs font-mono" style={{ color: statusColor }}>
            {value}
            {typeof value === "number" && value < 200 ? "%" : ""}
          </span>
        </div>
      </div>
      <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: statusColor }}
        />
      </div>
    </div>
  );
};

export function RightSidebar() {
  const tokens = useAuthStore((state) => state.tokens);
  const [sysStatus, setSysStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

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
      const res = await api.get("/api/auth/admin/system-status", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      setSysStatus(res.data);
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  }, [tokens]);

  useEffect(() => {
    loadData();
  }, [loadData]);
  useEffect(() => {
    const iv = setInterval(loadData, 3000);
    return () => clearInterval(iv);
  }, [loadData]);

  if (collapsed) {
    return (
      <div className="fixed right-0 top-16 bottom-0 w-8 bg-neutral-950/80 backdrop-blur-2xl border-l border-neutral-800/50 flex flex-col items-center py-4 z-30">
        <button
          onClick={() => setCollapsed(false)}
          className="p-1.5 rounded hover:bg-neutral-800/50 text-neutral-500 hover:text-white"
        >
          <ArrowUpRight className="w-3 h-3 rotate-180" />
        </button>
        <div className="flex-1 flex flex-col items-center justify-center gap-3 mt-4">
          {sysStatus?.cpu && (
            <div
              className={`w-2 h-2 rounded-full ${sysStatus.cpu.usage_percent > 70 ? "bg-red-500" : "bg-green-500"} animate-pulse`}
              title="CPU"
            />
          )}
          {sysStatus?.memory && (
            <div
              className={`w-2 h-2 rounded-full ${sysStatus.memory.percent > 70 ? "bg-red-500" : "bg-green-500"} animate-pulse`}
              title="RAM"
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed right-0 top-16 bottom-0 w-80 bg-neutral-950/80 backdrop-blur-2xl border-l border-neutral-800/50 overflow-y-auto z-30">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Activity className="w-4 h-4" style={{ color: "#22C55E" }} />
            Состояние системы
          </h3>
          <div className="flex items-center gap-1">
            <button
              onClick={loadData}
              className="p-1 rounded hover:bg-neutral-800/50 text-neutral-500 hover:text-white"
            >
              <RefreshCw
                className={`w-3 h-3 ${loading ? "animate-spin" : ""}`}
              />
            </button>
            <button
              onClick={() => setCollapsed(true)}
              className="p-1 rounded hover:bg-neutral-800/50 text-neutral-500 hover:text-white"
            >
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {loading && !sysStatus ? (
          <div className="text-neutral-600 text-xs text-center py-8">
            Загрузка...
          </div>
        ) : sysStatus ? (
          <div className="space-y-4">
            {/* Platform Info */}
            <div className="p-2 rounded-lg bg-neutral-900/30 border border-neutral-800/30 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-500">Хост</span>
                <span className="text-neutral-300 font-mono">
                  {sysStatus.hostname}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Платформа</span>
                <span className="text-neutral-300">{sysStatus.platform}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-500">Python</span>
                <span className="text-neutral-300 font-mono">
                  {sysStatus.python_version}
                </span>
              </div>
            </div>

            {/* CPU */}
            {sysStatus.cpu && (
              <div className="p-2 rounded-lg bg-neutral-900/30 border border-neutral-800/30">
                <div className="flex items-center gap-1.5 mb-2">
                  <Cpu className="w-3.5 h-3.5" style={{ color: "#3B82F6" }} />
                  <span className="text-xs font-medium text-white">CPU</span>
                  <span className="ml-auto text-[10px] text-neutral-500">
                    {sysStatus.cpu.cores_physical}P/
                    {sysStatus.cpu.cores_logical}L •{" "}
                    {sysStatus.cpu.freq_current} MHz
                  </span>
                </div>
                <ProgressBar
                  value={sysStatus.cpu.usage_percent}
                  label="Общая нагрузка"
                  icon={Cpu}
                />
                {sysStatus.cpu.per_cpu_percent
                  ?.slice(0, 8)
                  .map((pct: number, i: number) => (
                    <ProgressBar
                      key={i}
                      value={pct}
                      label={`Ядро ${i + 1}`}
                      icon={Zap}
                    />
                  ))}
              </div>
            )}

            {/* Memory */}
            {sysStatus.memory && (
              <div className="p-2 rounded-lg bg-neutral-900/30 border border-neutral-800/30">
                <div className="flex items-center gap-1.5 mb-2">
                  <Memory
                    className="w-3.5 h-3.5"
                    style={{ color: "#A855F7" }}
                  />
                  <span className="text-xs font-medium text-white">RAM</span>
                  <span className="ml-auto text-[10px] text-neutral-500">
                    {sysStatus.memory.used_gb}/{sysStatus.memory.total_gb} GB
                  </span>
                </div>
                <ProgressBar
                  value={sysStatus.memory.percent}
                  label={`Использовано ${sysStatus.memory.used_gb} GB`}
                  icon={Memory}
                />
                {sysStatus.memory.swap_total_gb > 0 && (
                  <ProgressBar
                    value={sysStatus.memory.swap_percent}
                    label={`Swap ${sysStatus.memory.swap_used_gb}/${sysStatus.memory.swap_total_gb} GB`}
                    icon={HardDrive}
                  />
                )}
              </div>
            )}

            {/* Disks */}
            {sysStatus.disks && sysStatus.disks.length > 0 && (
              <div className="p-2 rounded-lg bg-neutral-900/30 border border-neutral-800/30">
                <div className="flex items-center gap-1.5 mb-2">
                  <HardDrive
                    className="w-3.5 h-3.5"
                    style={{ color: "#F59E0B" }}
                  />
                  <span className="text-xs font-medium text-white">Диски</span>
                </div>
                {sysStatus.disks.map((d: any, i: number) => (
                  <ProgressBar
                    key={i}
                    value={d.percent}
                    label={`${d.mountpoint} (${d.used_gb}/${d.total_gb} GB)`}
                    icon={HardDrive}
                  />
                ))}
              </div>
            )}

            {/* Network */}
            {sysStatus.network && (
              <div className="p-2 rounded-lg bg-neutral-900/30 border border-neutral-800/30">
                <div className="flex items-center gap-1.5 mb-2">
                  <Wifi className="w-3.5 h-3.5" style={{ color: "#06B6D4" }} />
                  <span className="text-xs font-medium text-white">Сеть</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="p-1.5 rounded bg-neutral-800/30">
                    <div className="flex items-center justify-center gap-1 text-green-400">
                      <ArrowDownRight className="w-3 h-3" />
                      <span className="text-xs font-mono">
                        {sysStatus.network.bytes_recv_mb} MB
                      </span>
                    </div>
                    <div className="text-[9px] text-neutral-600">Получено</div>
                  </div>
                  <div className="p-1.5 rounded bg-neutral-800/30">
                    <div className="flex items-center justify-center gap-1 text-blue-400">
                      <ArrowUpRight className="w-3 h-3" />
                      <span className="text-xs font-mono">
                        {sysStatus.network.bytes_sent_mb} MB
                      </span>
                    </div>
                    <div className="text-[9px] text-neutral-600">
                      Отправлено
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center mt-2">
                  <div className="text-[10px] text-neutral-500">
                    📦 {sysStatus.network.packets_recv.toLocaleString()} пак.
                  </div>
                  <div className="text-[10px] text-neutral-500">
                    📤 {sysStatus.network.packets_sent.toLocaleString()} пак.
                  </div>
                </div>
              </div>
            )}

            {/* Processes */}
            {sysStatus.processes && (
              <div className="p-2 rounded-lg bg-neutral-900/30 border border-neutral-800/30">
                <div className="flex items-center gap-1.5 mb-2">
                  <Server
                    className="w-3.5 h-3.5"
                    style={{ color: "#22C55E" }}
                  />
                  <span className="text-xs font-medium text-white">
                    Процессы
                  </span>
                  <span className="ml-auto text-[10px] text-neutral-500">
                    {sysStatus.processes.total_processes} всего
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-2 text-[10px] text-neutral-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Uptime: {sysStatus.processes.uptime_days}д{" "}
                    {Math.floor(sysStatus.processes.uptime_hours % 24)}ч
                  </span>
                </div>
                {sysStatus.processes.top_processes
                  ?.slice(0, 5)
                  .map((p: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-0.5 text-xs"
                    >
                      <span
                        className="text-neutral-400 truncate flex-1 font-mono"
                        style={{ fontSize: "10px" }}
                      >
                        {p.name}
                      </span>
                      <span
                        className="text-neutral-500 ml-2 font-mono"
                        style={{ fontSize: "10px" }}
                      >
                        CPU {p.cpu_percent}%
                      </span>
                      <span
                        className="text-neutral-600 ml-1 font-mono"
                        style={{ fontSize: "10px" }}
                      >
                        MEM {p.memory_percent}%
                      </span>
                    </div>
                  ))}
              </div>
            )}

            {/* Timestamp */}
            <div className="text-[10px] text-neutral-700 text-center">
              Обновлено:{" "}
              {new Date(sysStatus.timestamp).toLocaleTimeString("ru-RU")}
            </div>
          </div>
        ) : (
          <div className="text-neutral-600 text-xs text-center py-8">
            Нет данных
          </div>
        )}
      </div>
    </div>
  );
}
