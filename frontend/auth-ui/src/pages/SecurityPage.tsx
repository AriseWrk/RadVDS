import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Activity,
  AlertTriangle,
  AlertOctagon,
  CheckCircle,
  XCircle,
  RefreshCw,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  Clock,
  Globe,
  Server,
  Key,
  Fingerprint,
  Wifi,
  WifiOff,
  Database,
  FileWarning,
  Zap,
  UserCheck,
  UserX,
  LogIn,
  LogOut,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  BellRing,
  BellOff,
  Home,
  User,
  LogOut as LogOutIcon,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { WaterFlowBackground } from "../components/WaterFlowBackground";
import { LeftSidebar } from "../components/LeftSidebar";

// ==================== TYPES ====================
interface Threat {
  id: string;
  type: string;
  severity: "critical" | "high" | "medium" | "low";
  source: string;
  target: string;
  description: string;
  timestamp: string;
  status: "active" | "mitigated" | "resolved" | "false_positive";
  confidence: number;
}

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  ip: string;
  status: "success" | "failed" | "blocked";
  details: string;
}

interface SecurityMetric {
  label: string;
  value: string | number;
  change: number;
  icon: any;
  color: string;
  status: "good" | "warning" | "critical";
}

interface Vulnerability {
  id: string;
  title: string;
  severity: "critical" | "high" | "medium" | "low";
  cvss: number;
  affected: string;
  status: "open" | "in_progress" | "patched" | "accepted";
  discovered: string;
  sla: string;
}

interface FirewallRule {
  id: string;
  name: string;
  direction: "inbound" | "outbound";
  protocol: string;
  port: string;
  source: string;
  action: "allow" | "deny" | "rate_limit";
  hits: number;
  enabled: boolean;
}

interface Session {
  id: string;
  user: string;
  ip: string;
  location: string;
  device: string;
  started: string;
  last_active: string;
  is_current: boolean;
}

// ==================== CONSTANTS ====================
const SEVERITY_COLORS: Record<
  string,
  { bg: string; text: string; border: string; icon: string }
> = {
  critical: {
    bg: "rgba(239, 68, 68, 0.1)",
    text: "#EF4444",
    border: "rgba(239, 68, 68, 0.3)",
    icon: "#EF4444",
  },
  high: {
    bg: "rgba(249, 115, 22, 0.1)",
    text: "#F97316",
    border: "rgba(249, 115, 22, 0.3)",
    icon: "#F97316",
  },
  medium: {
    bg: "rgba(245, 158, 11, 0.1)",
    text: "#F59E0B",
    border: "rgba(245, 158, 11, 0.3)",
    icon: "#F59E0B",
  },
  low: {
    bg: "rgba(34, 197, 94, 0.1)",
    text: "#22C55E",
    border: "rgba(34, 197, 94, 0.3)",
    icon: "#22C55E",
  },
};

const STATUS_COLORS: Record<string, string> = {
  active: "#EF4444",
  mitigated: "#F59E0B",
  resolved: "#22C55E",
  false_positive: "#6B7280",
  success: "#22C55E",
  failed: "#EF4444",
  blocked: "#F97316",
  open: "#EF4444",
  in_progress: "#3B82F6",
  patched: "#22C55E",
  accepted: "#6B7280",
  good: "#22C55E",
  warning: "#F59E0B",
  critical: "#EF4444",
};

// ==================== MOCK DATA ====================
const MOCK_THREATS: Threat[] = [
  {
    id: "THR-001",
    type: "Brute Force",
    severity: "high",
    source: "185.220.101.42 (Russia)",
    target: "auth-service:8000",
    description:
      "Обнаружена попытка подбора пароля к учётной записи admin@RADONEZH.DEV. Заблокировано после 15 попыток.",
    timestamp: "2026-04-07T14:23:15Z",
    status: "mitigated",
    confidence: 95,
  },
  {
    id: "THR-002",
    type: "SQL Injection",
    severity: "critical",
    source: "103.45.67.89 (China)",
    target: "api-gateway:3000",
    description:
      "Попытка SQL-инъекции в параметре search запроса /api/users. Запрос отклонён WAF.",
    timestamp: "2026-04-07T13:45:02Z",
    status: "resolved",
    confidence: 99,
  },
  {
    id: "THR-003",
    type: "XSS Attempt",
    severity: "medium",
    source: "45.33.32.156 (USA)",
    target: "frontend:5173",
    description:
      "Попытка внедрения XSS-кода через форму обратной связи. Санитизация сработала.",
    timestamp: "2026-04-07T12:10:33Z",
    status: "resolved",
    confidence: 87,
  },
  {
    id: "THR-004",
    type: "Port Scan",
    severity: "low",
    source: "192.168.1.105 (Internal)",
    target: "192.168.1.0/24",
    description:
      "Сканирование портов внутренней сети. Источник — рабочая станция отдела IT.",
    timestamp: "2026-04-07T11:30:00Z",
    status: "active",
    confidence: 72,
  },
  {
    id: "THR-005",
    type: "Credential Stuffing",
    severity: "high",
    source: "Multiple IPs (Botnet)",
    target: "auth-service:8000",
    description:
      "Массовая попытка входа с использованием утёкших учётных данных. 237 запросов за 5 минут.",
    timestamp: "2026-04-07T10:15:47Z",
    status: "mitigated",
    confidence: 98,
  },
];

const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: "AUD-1234",
    timestamp: "2026-04-07T14:25:00Z",
    user: "admin@RADONEZH.DEV",
    action: "LOGIN",
    resource: "auth-service",
    ip: "192.168.1.10",
    status: "success",
    details: "Успешный вход через MFA",
  },
  {
    id: "AUD-1233",
    timestamp: "2026-04-07T14:23:15Z",
    user: "unknown",
    action: "LOGIN_FAILED",
    resource: "auth-service",
    ip: "185.220.101.42",
    status: "failed",
    details: "Неверный пароль (попытка 15/15)",
  },
  {
    id: "AUD-1232",
    timestamp: "2026-04-07T14:20:00Z",
    user: "system",
    action: "FIREWALL_BLOCK",
    resource: "waf",
    ip: "103.45.67.89",
    status: "blocked",
    details: "SQL injection blocked",
  },
  {
    id: "AUD-1231",
    timestamp: "2026-04-07T14:15:30Z",
    user: "user1@RADONEZH.DEV",
    action: "PASSWORD_CHANGE",
    resource: "user-profile",
    ip: "192.168.1.25",
    status: "success",
    details: "Пароль изменён",
  },
  {
    id: "AUD-1230",
    timestamp: "2026-04-07T14:10:00Z",
    user: "system",
    action: "CERT_RENEWAL",
    resource: "ssl-manager",
    ip: "127.0.0.1",
    status: "success",
    details: "SSL сертификат обновлён (*.RADONEZH.DEV)",
  },
  {
    id: "AUD-1229",
    timestamp: "2026-04-07T13:55:12Z",
    user: "unknown",
    action: "API_ABUSE",
    resource: "api-gateway",
    ip: "45.33.32.156",
    status: "blocked",
    details: "Превышен лимит запросов (rate limit)",
  },
  {
    id: "AUD-1228",
    timestamp: "2026-04-07T13:45:02Z",
    user: "unknown",
    action: "SQL_INJECTION",
    resource: "api-gateway",
    ip: "103.45.67.89",
    status: "blocked",
    details: "WAF: SQL injection attempt",
  },
  {
    id: "AUD-1227",
    timestamp: "2026-04-07T13:30:00Z",
    user: "sysadmin@RADONEZH.DEV",
    action: "ROLE_CHANGE",
    resource: "admin-panel",
    ip: "192.168.1.5",
    status: "success",
    details: "Роль изменена: Склад → Отдел кадров",
  },
];

const MOCK_VULNERABILITIES: Vulnerability[] = [
  {
    id: "VULN-2026-001",
    title: "Critical RCE in Log4j",
    severity: "critical",
    cvss: 9.8,
    affected: "log4j 2.14.1",
    status: "in_progress",
    discovered: "2026-04-05",
    sla: "24h",
  },
  {
    id: "VULN-2026-002",
    title: "XSS в форме обратной связи",
    severity: "medium",
    cvss: 5.4,
    affected: "frontend v2.3.1",
    status: "open",
    discovered: "2026-04-06",
    sla: "30d",
  },
  {
    id: "VULN-2026-003",
    title: "Устаревший OpenSSL 1.1.1",
    severity: "high",
    cvss: 7.5,
    affected: "auth-service",
    status: "open",
    discovered: "2026-04-01",
    sla: "7d",
  },
  {
    id: "VULN-2026-004",
    title: "Missing HSTS header",
    severity: "low",
    cvss: 3.1,
    affected: "*.RADONEZH.DEV",
    status: "patched",
    discovered: "2026-03-28",
    sla: "90d",
  },
];

const MOCK_FIREWALL_RULES: FirewallRule[] = [
  {
    id: "FW-001",
    name: "Block TOR Exit Nodes",
    direction: "inbound",
    protocol: "TCP/UDP",
    port: "ALL",
    source: "TOR_EXIT_LIST",
    action: "deny",
    hits: 15847,
    enabled: true,
  },
  {
    id: "FW-002",
    name: "Rate Limit Auth API",
    direction: "inbound",
    protocol: "TCP",
    port: "8000",
    source: "0.0.0.0/0",
    action: "rate_limit",
    hits: 2341,
    enabled: true,
  },
  {
    id: "FW-003",
    name: "Allow Internal DB",
    direction: "outbound",
    protocol: "TCP",
    port: "5432",
    source: "192.168.1.0/24",
    action: "allow",
    hits: 458932,
    enabled: true,
  },
  {
    id: "FW-004",
    name: "Block Known Botnets",
    direction: "inbound",
    protocol: "TCP/UDP",
    port: "ALL",
    source: "BOTNET_IP_LIST",
    action: "deny",
    hits: 8234,
    enabled: true,
  },
  {
    id: "FW-005",
    name: "Allow HTTPS",
    direction: "inbound",
    protocol: "TCP",
    port: "443",
    source: "0.0.0.0/0",
    action: "allow",
    hits: 1234567,
    enabled: true,
  },
];

const MOCK_SESSIONS: Session[] = [
  {
    id: "sess-001",
    user: "admin@RADONEZH.DEV",
    ip: "192.168.1.10",
    location: "Москва, Офис",
    device: "Chrome / Windows 11",
    started: "2026-04-07T08:00:00Z",
    last_active: "2026-04-07T14:25:00Z",
    is_current: true,
  },
  {
    id: "sess-002",
    user: "admin@RADONEZH.DEV",
    ip: "10.0.0.5",
    location: "Москва, Дом",
    device: "Safari / iPhone 15",
    started: "2026-04-07T07:00:00Z",
    last_active: "2026-04-07T12:30:00Z",
    is_current: false,
  },
  {
    id: "sess-003",
    user: "user1@RADONEZH.DEV",
    ip: "192.168.1.25",
    location: "Москва, Офис",
    device: "Firefox / Ubuntu 24.04",
    started: "2026-04-07T09:00:00Z",
    last_active: "2026-04-07T14:20:00Z",
    is_current: false,
  },
];

// ==================== COMPONENT ====================
export function SecurityPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "threats"
    | "vulnerabilities"
    | "audit"
    | "firewall"
    | "sessions"
  >("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [threats, setThreats] = useState<Threat[]>(MOCK_THREATS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(MOCK_AUDIT_LOGS);
  const [vulnerabilities, setVulnerabilities] =
    useState<Vulnerability[]>(MOCK_VULNERABILITIES);
  const [firewallRules, setFirewallRules] =
    useState<FirewallRule[]>(MOCK_FIREWALL_RULES);
  const [sessions, setSessions] = useState<Session[]>(MOCK_SESSIONS);
  const [realtimeEnabled, setRealtimeEnabled] = useState(true);
  const [alertSoundEnabled, setAlertSoundEnabled] = useState(true);

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  // Simulate realtime updates
  useEffect(() => {
    if (!realtimeEnabled) return;
    const interval = setInterval(() => {
      // Simulate new audit log entry
      const newLog: AuditLog = {
        id: `AUD-${Math.floor(Math.random() * 9999)}`,
        timestamp: new Date().toISOString(),
        user: ["admin@RADONEZH.DEV", "user1@RADONEZH.DEV", "unknown"][
          Math.floor(Math.random() * 3)
        ],
        action: ["LOGIN", "API_CALL", "FILE_ACCESS", "ROLE_CHANGE"][
          Math.floor(Math.random() * 4)
        ],
        resource: "auth-service",
        ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
        status: (["success", "failed", "blocked"] as const)[
          Math.floor(Math.random() * 3)
        ],
        details: "Automated security check",
      };
      setAuditLogs((prev) => [newLog, ...prev].slice(0, 50));
    }, 5000);
    return () => clearInterval(interval);
  }, [realtimeEnabled]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  // Metrics
  const metrics: SecurityMetric[] = useMemo(
    () => [
      {
        label: "Активные угрозы",
        value: threats.filter((t) => t.status === "active").length,
        change: -12,
        icon: ShieldAlert,
        color: "#EF4444",
        status: "critical",
      },
      {
        label: "Уязвимости",
        value: vulnerabilities.filter((v) => v.status === "open").length,
        change: -5,
        icon: AlertTriangle,
        color: "#F97316",
        status: "warning",
      },
      {
        label: "Блокировки (24ч)",
        value: auditLogs.filter((l) => l.status === "blocked").length,
        change: +23,
        icon: ShieldCheck,
        color: "#22C55E",
        status: "good",
      },
      {
        label: "Активные сессии",
        value: sessions.length,
        change: 0,
        icon: Activity,
        color: "#3B82F6",
        status: "good",
      },
      {
        label: "Firewall Rules",
        value: firewallRules.filter((r) => r.enabled).length,
        change: 0,
        icon: Lock,
        color: "#A855F7",
        status: "good",
      },
      {
        label: "SSL Сертификат",
        value: "45 дней",
        change: 0,
        icon: Key,
        color: "#22C55E",
        status: "good",
      },
    ],
    [threats, vulnerabilities, auditLogs, sessions, firewallRules],
  );

  const tabs = [
    { id: "overview" as const, label: "Обзор", icon: Shield },
    { id: "threats" as const, label: "Угрозы", icon: ShieldAlert },
    { id: "vulnerabilities" as const, label: "Уязвимости", icon: AlertOctagon },
    { id: "audit" as const, label: "Аудит", icon: FileWarning },
    { id: "firewall" as const, label: "Файрвол", icon: Lock },
    { id: "sessions" as const, label: "Сессии", icon: Activity },
  ];

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "только что";
    if (diffMin < 60) return `${diffMin} мин назад`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} ч назад`;
    return date.toLocaleDateString("ru-RU");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400">
        <div className="text-center">
          <RefreshCw
            className="w-8 h-8 mx-auto mb-4 animate-spin"
            style={{ color: "#B91C1C" }}
          />
          <p>Загрузка модуля безопасности...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-black text-white overflow-hidden">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <WaterFlowBackground />
      <ParticleBackground />

      {/* Left Sidebar */}
      <LeftSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Header */}
      <header
        className="sticky top-0 h-16 bg-neutral-950/70 backdrop-blur-2xl border-b border-neutral-800/50 flex items-center justify-between px-6 z-40"
        style={{ marginLeft: sidebarCollapsed ? "70px" : "260px" }}
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/dashboard/admin")}
            className="p-2 rounded-lg hover:bg-neutral-800/50 transition-colors"
            title="На главную"
          >
            <Home className="w-5 h-5 text-neutral-400" />
          </button>
          <Shield className="w-6 h-6" style={{ color: "#EF4444" }} />
          <h1 className="text-xl font-bold text-white">Центр безопасности</h1>
          <span
            className="px-2 py-0.5 rounded text-xs font-medium"
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              color: "#EF4444",
              border: "1px solid rgba(239, 68, 68, 0.3)",
            }}
          >
            {threats.filter((t) => t.status === "active").length} активных угроз
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Realtime Toggle */}
          <button
            onClick={() => setRealtimeEnabled(!realtimeEnabled)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              realtimeEnabled
                ? "bg-green-950/50 text-green-400 border border-green-900/50"
                : "bg-neutral-900/50 text-neutral-500 border border-neutral-800/50"
            }`}
            title="Мониторинг в реальном времени"
          >
            <Activity
              className={`w-3.5 h-3.5 ${realtimeEnabled ? "animate-pulse" : ""}`}
            />
            Live
          </button>

          {/* Alert Sound Toggle */}
          <button
            onClick={() => setAlertSoundEnabled(!alertSoundEnabled)}
            className="p-2 rounded-lg hover:bg-neutral-800/50 transition-colors text-neutral-400 hover:text-white"
            title="Звук оповещений"
          >
            {alertSoundEnabled ? (
              <BellRing className="w-4 h-4" />
            ) : (
              <BellOff className="w-4 h-4" />
            )}
          </button>

          {/* Notifications */}
          <button className="relative p-2 rounded-lg hover:bg-neutral-800/50 transition-colors text-neutral-400 hover:text-white">
            <Bell className="w-5 h-5" />
            <span
              className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center"
              style={{ background: "#EF4444" }}
            >
              3
            </span>
          </button>

          {/* User */}
          <div className="flex items-center gap-3">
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
              onClick={() => navigate("/profile")}
              className="text-sm text-white font-medium hover:text-red-300 transition-colors cursor-pointer"
            >
              {user?.username}
            </button>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="btn-secondary flex items-center gap-2"
          >
            <LogOutIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main
        className="p-6 relative z-10"
        style={{ marginLeft: sidebarCollapsed ? "70px" : "260px" }}
      >
        {/* Tabs */}
        <div className="flex items-center gap-1 mb-6 border-b border-neutral-800/50 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === id
                  ? "border-red-600 text-white"
                  : "border-transparent text-neutral-400 hover:text-neutral-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* ==================== OVERVIEW ==================== */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {metrics.map(
                ({ label, value, change, icon: Icon, color, status }) => (
                  <div
                    key={label}
                    className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-4 hover:border-neutral-700/50 transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon className="w-5 h-5" style={{ color }} />
                      {change !== 0 && (
                        <div
                          className="flex items-center gap-0.5 text-xs"
                          style={{ color: change > 0 ? "#22C55E" : "#EF4444" }}
                        >
                          {change > 0 ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : (
                            <TrendingDown className="w-3 h-3" />
                          )}
                          {change > 0 ? "+" : ""}
                          {change}%
                        </div>
                      )}
                    </div>
                    <div className="text-2xl font-bold text-white">{value}</div>
                    <div className="text-xs text-neutral-500 mt-1">{label}</div>
                  </div>
                ),
              )}
            </div>

            {/* Threat Map + Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Threat Map Placeholder */}
              <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Globe className="w-4 h-4" style={{ color: "#3B82F6" }} />
                  Карта угроз
                </h3>
                <div className="relative h-64 bg-neutral-900/30 rounded-lg overflow-hidden">
                  {/* Simulated threat map visualization */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative w-full h-full">
                      {/* Central point */}
                      <div
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full"
                        style={{
                          background: "#B91C1C",
                          boxShadow: "0 0 20px rgba(185, 28, 28, 0.6)",
                        }}
                      />
                      {/* Threat lines */}
                      {threats.slice(0, 5).map((threat, i) => {
                        const angle = (i / 5) * Math.PI * 2;
                        const distance = 60 + Math.random() * 40;
                        const x = Math.cos(angle) * distance;
                        const y = Math.sin(angle) * distance;
                        return (
                          <div
                            key={threat.id}
                            className="absolute left-1/2 top-1/2"
                            style={{
                              transform: `translate(${x}px, ${y}px)`,
                            }}
                          >
                            <div
                              className="w-2 h-2 rounded-full animate-ping"
                              style={{
                                background:
                                  SEVERITY_COLORS[threat.severity].icon,
                                animationDuration: `${2 + i * 0.5}s`,
                              }}
                            />
                            <div
                              className="absolute inset-0 w-2 h-2 rounded-full"
                              style={{
                                background:
                                  SEVERITY_COLORS[threat.severity].icon,
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="absolute bottom-2 left-2 text-[10px] text-neutral-600">
                    RADONEZH.DEV Security Operations Center
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4" style={{ color: "#A855F7" }} />
                  Последняя активность
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {auditLogs.slice(0, 8).map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start gap-3 p-2 rounded-lg hover:bg-neutral-900/30 transition-colors"
                    >
                      <div
                        className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                        style={{ background: STATUS_COLORS[log.status] }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-white truncate">
                            {log.action}
                          </span>
                          <span className="text-[10px] text-neutral-600 ml-2">
                            {formatTime(log.timestamp)}
                          </span>
                        </div>
                        <div className="text-[10px] text-neutral-500 truncate">
                          {log.user} → {log.resource}
                        </div>
                        <div className="text-[10px] text-neutral-600 truncate">
                          {log.details}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
              <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4" style={{ color: "#F59E0B" }} />
                Быстрые действия
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  {
                    icon: ShieldAlert,
                    label: "Сканирование угроз",
                    color: "#EF4444",
                    desc: "Запустить полное сканирование",
                  },
                  {
                    icon: Lock,
                    label: "Обновить правила",
                    color: "#A855F7",
                    desc: "Синхронизировать файрвол",
                  },
                  {
                    icon: Key,
                    label: "Ротация ключей",
                    color: "#3B82F6",
                    desc: "Обновить API ключи",
                  },
                  {
                    icon: Database,
                    label: "Бэкап конфигурации",
                    color: "#22C55E",
                    desc: "Сохранить настройки",
                  },
                ].map(({ icon: Icon, label, color, desc }) => (
                  <button
                    key={label}
                    className="p-4 rounded-lg bg-neutral-900/30 border border-neutral-800/50 hover:border-neutral-700/50 transition-all text-left group"
                  >
                    <Icon
                      className="w-6 h-6 mb-2 transition-colors"
                      style={{ color }}
                    />
                    <div className="text-sm font-medium text-white group-hover:text-red-300 transition-colors">
                      {label}
                    </div>
                    <div className="text-[10px] text-neutral-600 mt-1">
                      {desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== THREATS ==================== */}
        {activeTab === "threats" && (
          <div className="space-y-4">
            {/* Search & Filter */}
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="text"
                  placeholder="Поиск угроз по типу, источнику, цели..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-red-900/50 text-sm"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-neutral-900/50 border border-neutral-800 text-sm text-neutral-400 hover:text-white transition-colors">
                <Filter className="w-4 h-4" />
                Фильтр
              </button>
            </div>

            {/* Threat Cards */}
            <div className="space-y-3">
              {threats
                .filter(
                  (t) =>
                    !search ||
                    t.type.toLowerCase().includes(search.toLowerCase()) ||
                    t.source.toLowerCase().includes(search.toLowerCase()) ||
                    t.target.toLowerCase().includes(search.toLowerCase()),
                )
                .map((threat) => {
                  const sevCfg = SEVERITY_COLORS[threat.severity];
                  return (
                    <div
                      key={threat.id}
                      className="bg-neutral-950/60 backdrop-blur-xl border rounded-xl p-5 hover:border-neutral-700/50 transition-all"
                      style={{ borderColor: sevCfg.border }}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <ShieldAlert
                            className="w-5 h-5"
                            style={{ color: sevCfg.icon }}
                          />
                          <div>
                            <div className="text-sm font-semibold text-white">
                              {threat.type}
                            </div>
                            <div className="text-[10px] text-neutral-500 font-mono">
                              {threat.id}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-medium"
                            style={{
                              background: sevCfg.bg,
                              color: sevCfg.text,
                            }}
                          >
                            {threat.severity.toUpperCase()}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-medium"
                            style={{
                              color: STATUS_COLORS[threat.status],
                              background: `${STATUS_COLORS[threat.status] || "#737373"}22`,
                            }}
                          >
                            {threat.status}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-neutral-400 mb-3">
                        {threat.description}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-neutral-600">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <ArrowUpRight className="w-3 h-3" />
                            Источник: {threat.source}
                          </span>
                          <span className="flex items-center gap-1">
                            <ArrowDownRight className="w-3 h-3" />
                            Цель: {threat.target}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span>Уверенность: {threat.confidence}%</span>
                          <span>{formatTime(threat.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* ==================== VULNERABILITIES ==================== */}
        {activeTab === "vulnerabilities" && (
          <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-800/50">
                  {[
                    "ID",
                    "Уязвимость",
                    "CVSS",
                    "Серьёзность",
                    "Затронуто",
                    "Статус",
                    "Обнаружена",
                    "SLA",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-[10px] font-semibold text-neutral-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/20">
                {vulnerabilities.map((vuln) => {
                  const sevCfg = SEVERITY_COLORS[vuln.severity];
                  return (
                    <tr
                      key={vuln.id}
                      className="hover:bg-neutral-900/30 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-neutral-400">
                        {vuln.id}
                      </td>
                      <td className="px-4 py-3 text-xs text-white font-medium max-w-[250px] truncate">
                        {vuln.title}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="font-mono text-xs font-bold"
                          style={{ color: sevCfg.text }}
                        >
                          {vuln.cvss.toFixed(1)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-medium"
                          style={{ background: sevCfg.bg, color: sevCfg.text }}
                        >
                          {vuln.severity.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-400 max-w-[150px] truncate">
                        {vuln.affected}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-medium"
                          style={{
                            color: STATUS_COLORS[vuln.status],
                            background: `${STATUS_COLORS[vuln.status] || "#737373"}22`,
                          }}
                        >
                          {vuln.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-500">
                        {vuln.discovered}
                      </td>
                      <td className="px-4 py-3 text-xs text-neutral-500">
                        {vuln.sla}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ==================== AUDIT LOG ==================== */}
        {activeTab === "audit" && (
          <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-800/50">
                  {[
                    "ID",
                    "Время",
                    "Пользователь",
                    "Действие",
                    "Ресурс",
                    "IP",
                    "Статус",
                    "Детали",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-[10px] font-semibold text-neutral-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/20">
                {auditLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-neutral-900/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-neutral-400">
                      {log.id}
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500">
                      {formatTime(log.timestamp)}
                    </td>
                    <td className="px-4 py-3 text-xs text-white font-medium">
                      {log.user}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-neutral-300">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-400">
                      {log.resource}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-neutral-500">
                      {log.ip}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-medium"
                        style={{
                          color: STATUS_COLORS[log.status],
                          background: `${STATUS_COLORS[log.status] || "#737373"}22`,
                        }}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500 max-w-[200px] truncate">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ==================== FIREWALL ==================== */}
        {activeTab === "firewall" && (
          <div className="space-y-4">
            {firewallRules.map((rule) => (
              <div
                key={rule.id}
                className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-4 hover:border-neutral-700/50 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <Lock
                      className="w-5 h-5"
                      style={{ color: rule.enabled ? "#22C55E" : "#737373" }}
                    />
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {rule.name}
                      </div>
                      <div className="text-[10px] text-neutral-500 font-mono">
                        {rule.id}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-neutral-500">
                      {rule.hits.toLocaleString()} попаданий
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        rule.action === "deny"
                          ? "bg-red-950/50 text-red-400"
                          : rule.action === "allow"
                            ? "bg-green-950/50 text-green-400"
                            : "bg-yellow-950/50 text-yellow-400"
                      }`}
                    >
                      {rule.action}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full ${rule.enabled ? "bg-green-500" : "bg-neutral-600"}`}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-4 text-[10px] text-neutral-500">
                  <span>{rule.direction === "inbound" ? "ВХОД" : "ИСХОД"}</span>
                  <span>Протокол: {rule.protocol}</span>
                  <span>Порт: {rule.port}</span>
                  <span>Источник: {rule.source}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== SESSIONS ==================== */}
        {activeTab === "sessions" && (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className={`bg-neutral-950/60 backdrop-blur-xl border rounded-xl p-4 transition-all ${
                  session.is_current
                    ? "border-green-900/50"
                    : "border-neutral-800/50 hover:border-neutral-700/50"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    {session.is_current ? (
                      <UserCheck className="w-5 h-5 text-green-400" />
                    ) : (
                      <UserX className="w-5 h-5 text-neutral-500" />
                    )}
                    <div>
                      <div className="text-sm font-semibold text-white flex items-center gap-2">
                        {session.user}
                        {session.is_current && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-green-950/50 text-green-400">
                            Текущая
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-neutral-500">
                        {session.device}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-neutral-500">
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      {session.location}
                    </span>
                    <span className="font-mono">{session.ip}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px] text-neutral-600">
                  <span>Начата: {formatTime(session.started)}</span>
                  <span>Активность: {formatTime(session.last_active)}</span>
                  {!session.is_current && (
                    <button className="px-3 py-1 rounded bg-red-950/50 text-red-400 hover:bg-red-900/50 transition-colors">
                      Завершить
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
