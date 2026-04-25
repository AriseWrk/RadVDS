import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Server,
  Monitor,
  Router,
  Phone,
  Terminal,
  Search,
  RefreshCw,
  Wifi,
  CheckCircle,
  Activity,
  Cpu,
  HardDrive,
  Clock,
  Globe,
  PhoneCall,
  PhoneOff,
  ChevronDown,
  ChevronRight,
  X,
  LogOut,
  User,
  Play,
  Copy,
  Wrench,
  Network,
  Shield,
  Zap,
  Home,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { WaterFlowBackground } from "../components/WaterFlowBackground";
import { LeftSidebar } from "../components/LeftSidebar";

const STATUS_COLORS: Record<string, string> = {
  online: "#22C55E",
  offline: "#EF4444",
  warning: "#F59E0B",
  unknown: "#737373",
};

const DEVICE_TYPE_ICONS: Record<string, any> = {
  switch: Network,
  router: Globe,
  firewall: Shield,
  access_point: Wifi,
};

export function SysadminDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [activeTab, setActiveTab] = useState<
    "servers" | "workstations" | "network" | "phones" | "tools"
  >("servers");
  const [servers, setServers] = useState<any[]>([]);
  const [workstations, setWorkstations] = useState<any[]>([]);
  const [netDevices, setNetDevices] = useState<any[]>([]);
  const [phones, setPhones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Tool states
  const [toolCmd, setToolCmd] = useState("");
  const [toolOutput, setToolOutput] = useState("");
  const [toolRunning, setToolRunning] = useState(false);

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
    const [s, w, n, p] = await Promise.all([
      apiCall("/api/auth/admin/servers"),
      apiCall("/api/auth/admin/workstations"),
      apiCall("/api/auth/admin/network-devices"),
      apiCall("/api/auth/admin/ip-phones"),
    ]);
    if (s) setServers(s);
    if (w) setWorkstations(w);
    if (n) setNetDevices(n);
    if (p) setPhones(p);
    setLoading(false);
  }, [apiCall]);

  useEffect(() => {
    loadData();
  }, [loadData]);
  useEffect(() => {
    const iv = setInterval(loadData, 10000);
    return () => clearInterval(iv);
  }, [loadData]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const runTool = async (cmd: string) => {
    setToolRunning(true);
    setToolOutput(`> ${cmd}\n\n[Выполняется...]`);
    await new Promise((r) => setTimeout(r, 1500));
    let output = `> ${cmd}\n\n`;
    if (cmd.startsWith("ping")) {
      const host = cmd.split(" ")[1] || "192.168.1.1";
      output += `PING ${host} 56(84) bytes of data.\n`;
      for (let i = 1; i <= 4; i++)
        output += `64 bytes from ${host}: icmp_seq=${i} ttl=64 time=${(Math.random() * 10 + 1).toFixed(1)} ms\n`;
      output += `\n--- ${host} ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss, time 3005ms\n`;
    } else if (cmd.startsWith("tracert") || cmd.startsWith("traceroute")) {
      const host = cmd.split(" ")[1] || "8.8.8.8";
      output += `Tracing route to ${host} over max 30 hops\n\n`;
      const hops = ["192.168.1.1", "10.0.0.1", "172.16.0.1", host];
      hops.forEach((h, i) => {
        output += `  ${i + 1}    ${(Math.random() * 5 + 1).toFixed(0)} ms    ${(Math.random() * 5 + 1).toFixed(0)} ms    ${(Math.random() * 5 + 1).toFixed(0)} ms  ${h}\n`;
      });
    } else if (cmd.startsWith("nslookup")) {
      const host = cmd.split(" ")[1] || "arise.local";
      output += `Server:  192.168.1.1\nAddress: 192.168.1.1#53\n\nNon-authoritative answer:\nName:    ${host}\nAddress: 192.168.1.${Math.floor(Math.random() * 254 + 1)}\n`;
    } else if (cmd.startsWith("nmap")) {
      const host = cmd.split(" ")[1] || "192.168.1.1";
      output += `Starting Nmap 7.94 scan of ${host}\n\nPORT     STATE  SERVICE\n22/tcp   open   ssh\n80/tcp   open   http\n443/tcp  open   https\n3306/tcp closed mysql\n\nNmap done: 1 IP address (1 host up) scanned in 2.34 seconds\n`;
    } else if (cmd.startsWith("ipconfig") || cmd.startsWith("ifconfig")) {
      output += `Windows IP Configuration\n\nEthernet adapter Ethernet:\n   Connection-specific DNS Suffix  . : arise.local\n   IPv4 Address. . . . . . . . . . . : 192.168.1.100\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : 192.168.1.1\n`;
    } else if (cmd.startsWith("netstat")) {
      output += `Proto  Local Address          Foreign Address        State\nTCP    0.0.0.0:80             0.0.0.0:0              LISTENING\nTCP    0.0.0.0:443            0.0.0.0:0              LISTENING\nTCP    0.0.0.0:3000           0.0.0.0:0              LISTENING\nTCP    192.168.1.100:443      192.168.1.50:54321       ESTABLISHED\nTCP    192.168.1.100:443      192.168.1.51:54322       ESTABLISHED\nUDP    0.0.0.0:53             *:*\n`;
    } else {
      output += `Command: ${cmd}\nResult: [output simulated]\n\n`;
    }
    setToolOutput(output);
    setToolRunning(false);
  };

  const tabs = [
    {
      id: "servers" as const,
      label: "Серверы",
      icon: Server,
      count: servers.length,
    },
    {
      id: "workstations" as const,
      label: "Рабочие станции",
      icon: Monitor,
      count: workstations.length,
    },
    {
      id: "network" as const,
      label: "Сеть",
      icon: Router,
      count: netDevices.length,
    },
    {
      id: "phones" as const,
      label: "IP Телефония",
      icon: Phone,
      count: phones.length,
    },
    { id: "tools" as const, label: "Утилиты", icon: Terminal, count: 0 },
  ];

  const onlineServers = servers.filter((s) => s.status === "online").length;
  const onlineWS = workstations.filter((w) => w.is_online).length;
  const onlinePhones = phones.filter((p) => p.registered).length;

  if (loading && !servers.length)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400">
        Загрузка...
      </div>
    );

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
            <Terminal className="w-6 h-6" style={{ color: "#0D9488" }} />
            <h1 className="text-xl font-bold text-white">
              Системное администрирование
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-xs text-neutral-400">
              <Server className="w-3 h-3" />
              <span className="text-green-400">
                {onlineServers}/{servers.length}
              </span>
              <span className="text-neutral-700 mx-1">|</span>
              <Monitor className="w-3 h-3" />
              <span className="text-green-400">
                {onlineWS}/{workstations.length}
              </span>
              <span className="text-neutral-700 mx-1">|</span>
              <Phone className="w-3 h-3" />
              <span className="text-green-400">
                {onlinePhones}/{phones.length}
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

        {/* Main */}
        <main className="p-4 relative z-10">
          {/* Tabs */}
          <div className="flex items-center gap-1 mb-4 border-b border-neutral-800/50">
            {tabs.map(({ id, label, icon: Icon, count }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === id ? "border-teal-600 text-white" : "border-transparent text-neutral-400 hover:text-neutral-200"}`}
              >
                <Icon className="w-4 h-4" />
                {label}
                {count > 0 && (
                  <span className="text-xs text-neutral-600">({count})</span>
                )}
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

          {/* Search */}
          {activeTab !== "tools" && (
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Поиск по имени, IP, отделу..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-teal-900/50 text-sm"
              />
            </div>
          )}

          {/* Servers */}
          {activeTab === "servers" && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {servers
                .filter(
                  (s) =>
                    s.name.toLowerCase().includes(search.toLowerCase()) ||
                    s.ip_address.includes(search),
                )
                .map((srv) => (
                  <div
                    key={srv.id}
                    className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden"
                  >
                    <div
                      className="p-4 border-b border-neutral-800/30"
                      style={{
                        borderTop: `3px solid ${STATUS_COLORS[srv.status] || "#737373"}`,
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center ${srv.status === "online" ? "bg-green-950/50" : "bg-red-950/50"}`}
                          >
                            <Server
                              className="w-5 h-5"
                              style={{ color: STATUS_COLORS[srv.status] }}
                            />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-white">
                              {srv.name}
                            </div>
                            <div className="text-xs text-neutral-500 font-mono">
                              {srv.ip_address}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`px-2 py-0.5 rounded text-[10px] font-medium ${srv.status === "online" ? "bg-green-950/50 text-green-400" : "bg-red-950/50 text-red-400"}`}
                        >
                          {srv.status}
                        </div>
                      </div>
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="text-xs text-neutral-500">
                        {srv.os} • {srv.role}
                      </div>
                      {[
                        {
                          label: "CPU",
                          value: srv.cpu_percent,
                          color: "#3B82F6",
                        },
                        {
                          label: "RAM",
                          value: srv.memory_percent,
                          color: "#A855F7",
                        },
                        {
                          label: "Disk",
                          value: srv.disk_percent,
                          color: "#F59E0B",
                        },
                      ].map((m) => (
                        <div key={m.label}>
                          <div className="flex justify-between text-[10px] mb-0.5">
                            <span className="text-neutral-500">{m.label}</span>
                            <span style={{ color: m.color }}>{m.value}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${m.value}%`,
                                background:
                                  m.value > 90
                                    ? "#EF4444"
                                    : m.value > 70
                                      ? "#F59E0B"
                                      : m.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                      <div className="flex items-center gap-1 text-[10px] text-neutral-600">
                        <Clock className="w-3 h-3" />
                        Uptime: {srv.uptime_hours}ч (
                        {(srv.uptime_hours / 24).toFixed(0)}д)
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Workstations */}
          {activeTab === "workstations" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-800/50">
                      {[
                        "Статус",
                        "Имя",
                        "IP",
                        "Отдел",
                        "Пользователь",
                        "ОС",
                        "CPU",
                        "RAM",
                        "Диск",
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
                    {workstations
                      .filter(
                        (w) =>
                          !search ||
                          w.name.toLowerCase().includes(search.toLowerCase()) ||
                          w.department
                            ?.toLowerCase()
                            .includes(search.toLowerCase()) ||
                          w.ip_address?.includes(search),
                      )
                      .map((ws) => (
                        <tr
                          key={ws.id}
                          className="hover:bg-neutral-900/30 transition-colors"
                        >
                          <td className="px-3 py-2">
                            <div
                              className={`w-2 h-2 rounded-full ${ws.is_online ? "bg-green-500" : "bg-red-500"}`}
                            />
                          </td>
                          <td className="px-3 py-2 font-mono text-xs text-white">
                            {ws.name}
                          </td>
                          <td className="px-3 py-2 font-mono text-xs text-neutral-400">
                            {ws.ip_address || "—"}
                          </td>
                          <td className="px-3 py-2 text-xs text-neutral-300">
                            {ws.department || "—"}
                          </td>
                          <td className="px-3 py-2 text-xs text-neutral-400">
                            {ws.user_name || "—"}
                          </td>
                          <td className="px-3 py-2 text-xs text-neutral-500">
                            {ws.os || "—"}
                          </td>
                          <td className="px-3 py-2 text-xs text-neutral-400">
                            {ws.cpu_model || "—"}
                          </td>
                          <td className="px-3 py-2 text-xs text-neutral-300">
                            {ws.ram_gb}GB
                          </td>
                          <td className="px-3 py-2 text-xs text-neutral-300">
                            {ws.disk_gb}GB
                          </td>
                          <td className="px-3 py-2">
                            <button
                              onClick={() =>
                                setExpandedId(
                                  expandedId === ws.id ? null : ws.id,
                                )
                              }
                              className="text-neutral-500 hover:text-white"
                            >
                              {expandedId === ws.id ? (
                                <ChevronDown className="w-3 h-3" />
                              ) : (
                                <ChevronRight className="w-3 h-3" />
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Network Devices */}
          {activeTab === "network" && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {netDevices
                .filter(
                  (d) =>
                    d.name.toLowerCase().includes(search.toLowerCase()) ||
                    d.ip_address.includes(search),
                )
                .map((dev) => {
                  const IconComp = DEVICE_TYPE_ICONS[dev.device_type] || Globe;
                  return (
                    <div
                      key={dev.id}
                      className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden"
                    >
                      <div
                        className="p-4 border-b border-neutral-800/30"
                        style={{
                          borderTop: `3px solid ${STATUS_COLORS[dev.status] || "#737373"}`,
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{
                              background: `${STATUS_COLORS[dev.status] || "#737373"}22`,
                            }}
                          >
                            <IconComp
                              className="w-5 h-5"
                              style={{ color: STATUS_COLORS[dev.status] }}
                            />
                          </div>
                          <div className="flex-1">
                            <div className="text-sm font-semibold text-white">
                              {dev.name}
                            </div>
                            <div className="text-xs text-neutral-500 font-mono">
                              {dev.ip_address} • {dev.vendor} {dev.model}
                            </div>
                          </div>
                          <div
                            className={`px-2 py-0.5 rounded text-[10px] font-medium ${dev.status === "online" ? "bg-green-950/50 text-green-400" : "bg-red-950/50 text-red-400"}`}
                          >
                            {dev.status}
                          </div>
                        </div>
                      </div>
                      <div className="p-4 space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Тип</span>
                          <span className="text-neutral-300">
                            {dev.device_type}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-500">Uptime</span>
                          <span className="text-neutral-300">
                            {dev.uptime_hours > 0
                              ? `${(dev.uptime_hours / 24).toFixed(0)}д`
                              : "—"}
                          </span>
                        </div>
                        {dev.ports_total > 0 && (
                          <>
                            <div className="flex justify-between">
                              <span className="text-neutral-500">Порты</span>
                              <span className="text-neutral-300">
                                {dev.ports_active}/{dev.ports_total}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-teal-600 transition-all"
                                style={{
                                  width: `${(dev.ports_active / dev.ports_total) * 100}%`,
                                }}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* IP Phones */}
          {activeTab === "phones" && (
            <div className="bg-neutral-950/60 border border-neutral-800/50 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-800/50">
                      {[
                        "Статус",
                        "Внутр.",
                        "Имя",
                        "Пользователь",
                        "Отдел",
                        "IP",
                        "Модель",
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
                    {phones
                      .filter(
                        (p) =>
                          !search ||
                          p.extension.includes(search) ||
                          p.name
                            ?.toLowerCase()
                            .includes(search.toLowerCase()) ||
                          p.department
                            ?.toLowerCase()
                            .includes(search.toLowerCase()),
                      )
                      .map((ph) => (
                        <tr
                          key={ph.id}
                          className="hover:bg-neutral-900/30 transition-colors"
                        >
                          <td className="px-3 py-2">
                            {ph.registered ? (
                              <PhoneCall className="w-4 h-4 text-green-400" />
                            ) : (
                              <PhoneOff className="w-4 h-4 text-red-400" />
                            )}
                          </td>
                          <td className="px-3 py-2 font-mono text-sm font-bold text-white">
                            {ph.extension}
                          </td>
                          <td className="px-3 py-2 text-xs text-neutral-300">
                            {ph.name}
                          </td>
                          <td className="px-3 py-2 text-xs text-neutral-400">
                            {ph.user_name || "—"}
                          </td>
                          <td className="px-3 py-2 text-xs text-neutral-500">
                            {ph.department || "—"}
                          </td>
                          <td className="px-3 py-2 font-mono text-xs text-neutral-400">
                            {ph.ip_address || "—"}
                          </td>
                          <td className="px-3 py-2 text-xs text-neutral-500">
                            {ph.vendor} {ph.model}
                          </td>
                          <td className="px-3 py-2">
                            <button
                              onClick={() =>
                                setExpandedId(
                                  expandedId === ph.id ? null : ph.id,
                                )
                              }
                              className="text-neutral-500 hover:text-white"
                            >
                              {expandedId === ph.id ? (
                                <ChevronDown className="w-3 h-3" />
                              ) : (
                                <ChevronRight className="w-3 h-3" />
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tools */}
          {activeTab === "tools" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-1 space-y-2">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <Wrench className="w-4 h-4" />
                  Быстрые команды
                </h3>
                {[
                  { label: "Ping шлюза", cmd: "ping 192.168.1.1" },
                  { label: "Ping DNS Google", cmd: "ping 8.8.8.8" },
                  {
                    label: "Traceroute до сервера",
                    cmd: "tracert 192.168.1.10",
                  },
                  {
                    label: "NSLOOKUP arisen.local",
                    cmd: "nslookup arise.local",
                  },
                  { label: "Nmap скан сервера", cmd: "nmap 192.168.1.10" },
                  { label: "IP Config", cmd: "ipconfig /all" },
                  { label: "Netstat активные", cmd: "netstat -an" },
                ].map(({ label, cmd }) => (
                  <button
                    key={cmd}
                    onClick={() => runTool(cmd)}
                    disabled={toolRunning}
                    className="w-full flex items-center gap-3 p-3 rounded-lg bg-neutral-900/30 border border-neutral-800/30 hover:border-teal-900/50 hover:bg-neutral-900/50 transition-all disabled:opacity-50 text-left"
                  >
                    <Terminal className="w-4 h-4 text-teal-400" />
                    <span className="text-sm text-neutral-300">{label}</span>
                  </button>
                ))}
                <div className="mt-4">
                  <label className="block text-xs text-neutral-500 mb-1">
                    Своя команда
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={toolCmd}
                      onChange={(e) => setToolCmd(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && toolCmd && runTool(toolCmd)
                      }
                      placeholder="Введите команду..."
                      className="flex-1 px-3 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-teal-900/50 font-mono"
                    />
                    <button
                      onClick={() => toolCmd && runTool(toolCmd)}
                      disabled={toolRunning || !toolCmd}
                      className="px-3 py-2 rounded-lg text-white text-sm font-medium disabled:opacity-50"
                      style={{ background: "#0D9488" }}
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-2">
                <div className="bg-neutral-950/80 border border-neutral-800/50 rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-800/50">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-teal-400" />
                      <span className="text-xs text-neutral-400">Терминал</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(toolOutput);
                        }}
                        className="p-1 rounded hover:bg-neutral-800/50 text-neutral-500 hover:text-white"
                        title="Копировать"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => setToolOutput("")}
                        className="p-1 rounded hover:bg-neutral-800/50 text-neutral-500 hover:text-white"
                        title="Очистить"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <pre className="p-4 text-xs text-green-400 font-mono overflow-auto max-h-[500px] whitespace-pre-wrap">
                    {toolOutput || "Выберите команду или введите свою...\n"}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>{" "}
      {/* close main content wrapper */}
    </div>
  );
}
