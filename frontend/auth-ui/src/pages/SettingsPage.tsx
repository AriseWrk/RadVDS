import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Settings as SettingsIcon,
  Home,
  User,
  LogOut,
  CheckCircle,
  AlertCircle,
  X,
  Shield,
  Mail,
  Bell,
  Palette,
  Database,
  Server,
  Clock,
  Lock,
  Globe,
  Smartphone,
  Monitor,
  Key,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Download,
  Upload,
  Trash2,
  Moon,
  Sun,
  Laptop,
  RotateCcw,
  Zap,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { WaterFlowBackground } from "../components/WaterFlowBackground";
import { LeftSidebar } from "../components/LeftSidebar";

type TabId =
  | "general"
  | "security"
  | "email"
  | "notifications"
  | "appearance"
  | "backup"
  | "api"
  | "maintenance";

interface SettingsState {
  // General
  companyName: string;
  language: string;
  timezone: string;
  dateFormat: string;
  itemsPerPage: number;

  // Security
  minPasswordLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  maxLoginAttempts: number;
  lockoutDuration: number;
  sessionTimeout: number;
  refreshTokenExpiry: number;
  accessTokenExpiry: number;
  enable2FA: boolean;
  passwordHistory: number;

  // Email
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  smtpSecure: boolean;
  fromEmail: string;
  fromName: string;
  enableEmailNotifications: boolean;

  // Notifications
  notifyOnUserCreate: boolean;
  notifyOnUserDelete: boolean;
  notifyOnRoleChange: boolean;
  notifyOnLoginFailure: boolean;
  notifyOnSystemError: boolean;
  notifyOnBackupComplete: boolean;
  notifyOnSecurityAlert: boolean;
  notificationSound: boolean;

  // Appearance
  theme: "light" | "dark" | "system";
  accentColor: string;
  fontSize: "small" | "medium" | "large";
  animationsEnabled: boolean;
  compactMode: boolean;
  showSidebar: boolean;

  // API
  enableRateLimiting: boolean;
  rateLimitWindow: number;
  rateLimitMaxRequests: number;
  enableCors: boolean;
  corsOrigins: string;
  enableCompression: boolean;
  maxRequestBodySize: number;

  // Backup
  autoBackupEnabled: boolean;
  backupFrequency: string;
  backupRetention: number;
  backupLocation: string;
  includeUsers: boolean;
  includeRoles: boolean;
  includeNotifications: boolean;
  includeLogs: boolean;

  // Maintenance
  enableMaintenanceMode: boolean;
  maintenanceMessage: string;
  cacheEnabled: boolean;
  cacheTTL: number;
  logRetentionDays: number;
  maxLogEntries: number;
}

const DEFAULT_SETTINGS: SettingsState = {
  companyName: "RADONEZH.DEV",
  language: "ru",
  timezone: "Europe/Moscow",
  dateFormat: "DD.MM.YYYY",
  itemsPerPage: 20,

  minPasswordLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  maxLoginAttempts: 5,
  lockoutDuration: 30,
  sessionTimeout: 60,
  refreshTokenExpiry: 7,
  accessTokenExpiry: 30,
  enable2FA: false,
  passwordHistory: 3,

  smtpHost: "smtp.gmail.com",
  smtpPort: 587,
  smtpUser: "",
  smtpPassword: "",
  smtpSecure: true,
  fromEmail: "noreply@radonezh.dev",
  fromName: "AriseLit System",
  enableEmailNotifications: false,

  notifyOnUserCreate: true,
  notifyOnUserDelete: true,
  notifyOnRoleChange: true,
  notifyOnLoginFailure: true,
  notifyOnSystemError: true,
  notifyOnBackupComplete: true,
  notifyOnSecurityAlert: true,
  notificationSound: true,

  theme: "dark",
  accentColor: "#B91C1C",
  fontSize: "medium",
  animationsEnabled: true,
  compactMode: false,
  showSidebar: true,

  enableRateLimiting: true,
  rateLimitWindow: 15,
  rateLimitMaxRequests: 100,
  enableCors: true,
  corsOrigins: "http://localhost:5173",
  enableCompression: true,
  maxRequestBodySize: 10,

  autoBackupEnabled: true,
  backupFrequency: "daily",
  backupRetention: 30,
  backupLocation: "/backups",
  includeUsers: true,
  includeRoles: true,
  includeNotifications: true,
  includeLogs: false,

  enableMaintenanceMode: false,
  maintenanceMessage: "",
  cacheEnabled: true,
  cacheTTL: 3600,
  logRetentionDays: 90,
  maxLogEntries: 5000,
};

const ACCENT_COLORS = [
  "#B91C1C",
  "#DC2626",
  "#EA580C",
  "#D97706",
  "#65A30D",
  "#059669",
  "#0D9488",
  "#0891B2",
  "#0284C7",
  "#1D4ED8",
  "#4F46E5",
  "#7C3AED",
  "#9333EA",
  "#C026D3",
];

export function SettingsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<TabId>("general");
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("ariselit-settings");
    if (saved) {
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(saved) });
      } catch {}
    }
  }, []);

  const updateSetting = <K extends keyof SettingsState>(
    key: K,
    value: SettingsState[K],
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const saveSettings = () => {
    localStorage.setItem("ariselit-settings", JSON.stringify(settings));
    setSuccess("Настройки сохранены");
    setTimeout(() => setSuccess(null), 3000);
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.removeItem("ariselit-settings");
    setSuccess("Настройки сброшены");
    setTimeout(() => setSuccess(null), 3000);
  };

  const exportSettings = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `settings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importSettings = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target?.result as string);
        setSettings({ ...DEFAULT_SETTINGS, ...imported });
        setSuccess("Настройки импортированы");
      } catch {
        alert("Ошибка чтения файла");
      }
    };
    reader.readAsText(file);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const tabs: { id: TabId; label: string; icon: any }[] = [
    { id: "general", label: "Общие", icon: Globe },
    { id: "security", label: "Безопасность", icon: Shield },
    { id: "email", label: "Email / SMTP", icon: Mail },
    { id: "notifications", label: "Уведомления", icon: Bell },
    { id: "appearance", label: "Внешний вид", icon: Palette },
    { id: "api", label: "API / Сеть", icon: Server },
    { id: "backup", label: "Бэкапы", icon: Database },
    { id: "maintenance", label: "Обслуживание", icon: Zap },
  ];

  const Toggle = ({
    checked,
    onChange,
  }: {
    checked: boolean;
    onChange: (v: boolean) => void;
  }) => (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-5 rounded-full transition-colors ${checked ? "bg-red-600" : "bg-neutral-700"}`}
    >
      <div
        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${checked ? "left-5" : "left-0.5"}`}
      />
    </button>
  );

  const Input = ({
    label,
    value,
    onChange,
    type = "text",
    placeholder,
  }: any) => (
    <div>
      <label className="block text-xs text-neutral-400 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-red-900/50"
      />
    </div>
  );

  const Select = ({ label, value, onChange, options }: any) => (
    <div>
      <label className="block text-xs text-neutral-400 mb-1">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-red-900/50"
      >
        {options.map((o: any) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "general":
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Globe className="w-5 h-5" style={{ color: "#3B82F6" }} />
              Общие настройки
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Название компании"
                value={settings.companyName}
                onChange={(v: string) => updateSetting("companyName", v)}
              />
              <Input
                label="Формат даты"
                value={settings.dateFormat}
                onChange={(v: string) => updateSetting("dateFormat", v)}
              />
              <Select
                label="Язык"
                value={settings.language}
                onChange={(v: string) => updateSetting("language", v)}
                options={[
                  { value: "ru", label: "Русский" },
                  { value: "en", label: "English" },
                ]}
              />
              <Select
                label="Часовой пояс"
                value={settings.timezone}
                onChange={(v: string) => updateSetting("timezone", v)}
                options={[
                  { value: "Europe/Moscow", label: "Москва (UTC+3)" },
                  { value: "Europe/Samara", label: "Самара (UTC+4)" },
                  {
                    value: "Asia/Yekaterinburg",
                    label: "Екатеринбург (UTC+5)",
                  },
                  { value: "Asia/Novosibirsk", label: "Новосибирск (UTC+7)" },
                  { value: "Asia/Vladivostok", label: "Владивосток (UTC+10)" },
                ]}
              />
              <Input
                label="Элементов на страницу"
                value={settings.itemsPerPage}
                onChange={(v: string) =>
                  updateSetting("itemsPerPage", parseInt(v) || 20)
                }
                type="number"
              />
            </div>
          </div>
        );
      case "security":
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Shield className="w-5 h-5" style={{ color: "#22C55E" }} />
              Безопасность
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Мин. длина пароля"
                value={settings.minPasswordLength}
                onChange={(v: string) =>
                  updateSetting("minPasswordLength", parseInt(v) || 8)
                }
                type="number"
              />
              <Input
                label="Макс. попыток входа"
                value={settings.maxLoginAttempts}
                onChange={(v: string) =>
                  updateSetting("maxLoginAttempts", parseInt(v) || 5)
                }
                type="number"
              />
              <Input
                label="Блокировка (мин)"
                value={settings.lockoutDuration}
                onChange={(v: string) =>
                  updateSetting("lockoutDuration", parseInt(v) || 30)
                }
                type="number"
              />
              <Input
                label="Таймаут сессии (мин)"
                value={settings.sessionTimeout}
                onChange={(v: string) =>
                  updateSetting("sessionTimeout", parseInt(v) || 60)
                }
                type="number"
              />
              <Input
                label="Срок Access Token (мин)"
                value={settings.accessTokenExpiry}
                onChange={(v: string) =>
                  updateSetting("accessTokenExpiry", parseInt(v) || 30)
                }
                type="number"
              />
              <Input
                label="Срок Refresh Token (дни)"
                value={settings.refreshTokenExpiry}
                onChange={(v: string) =>
                  updateSetting("refreshTokenExpiry", parseInt(v) || 7)
                }
                type="number"
              />
              <Input
                label="История паролей"
                value={settings.passwordHistory}
                onChange={(v: string) =>
                  updateSetting("passwordHistory", parseInt(v) || 3)
                }
                type="number"
              />
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-neutral-300">
                Требования к паролю
              </h4>
              {[
                {
                  key: "requireUppercase" as const,
                  label: "Заглавные буквы (A-Z)",
                },
                {
                  key: "requireLowercase" as const,
                  label: "Строчные буквы (a-z)",
                },
                { key: "requireNumbers" as const, label: "Цифры (0-9)" },
                {
                  key: "requireSpecialChars" as const,
                  label: "Спецсимволы (!@#$...)",
                },
              ].map(({ key, label }) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg"
                >
                  <span className="text-sm text-neutral-300">{label}</span>
                  <Toggle
                    checked={settings[key]}
                    onChange={(v) => updateSetting(key, v)}
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg">
              <div>
                <div className="text-sm text-neutral-300">
                  Двухфакторная аутентификация
                </div>
                <div className="text-xs text-neutral-500">
                  Дополнительная защита через TOTP
                </div>
              </div>
              <Toggle
                checked={settings.enable2FA}
                onChange={(v) => updateSetting("enable2FA", v)}
              />
            </div>
          </div>
        );
      case "email":
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Mail className="w-5 h-5" style={{ color: "#F59E0B" }} />
              Email / SMTP
            </h3>
            <div className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg">
              <div>
                <div className="text-sm text-neutral-300">
                  Отправлять email-уведомления
                </div>
                <div className="text-xs text-neutral-500">
                  Включить SMTP рассылку
                </div>
              </div>
              <Toggle
                checked={settings.enableEmailNotifications}
                onChange={(v) => updateSetting("enableEmailNotifications", v)}
              />
            </div>
            {settings.enableEmailNotifications && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="SMTP хост"
                  value={settings.smtpHost}
                  onChange={(v: string) => updateSetting("smtpHost", v)}
                />
                <Input
                  label="SMTP порт"
                  value={settings.smtpPort}
                  onChange={(v: string) =>
                    updateSetting("smtpPort", parseInt(v) || 587)
                  }
                  type="number"
                />
                <Input
                  label="SMTP пользователь"
                  value={settings.smtpUser}
                  onChange={(v: string) => updateSetting("smtpUser", v)}
                />
                <div>
                  <label className="block text-xs text-neutral-400 mb-1">
                    SMTP пароль
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={settings.smtpPassword}
                      onChange={(e) =>
                        updateSetting("smtpPassword", e.target.value)
                      }
                      className="w-full px-3 py-2 pr-10 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-amber-900/50"
                    />
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <Input
                  label="Email отправителя"
                  value={settings.fromEmail}
                  onChange={(v: string) => updateSetting("fromEmail", v)}
                />
                <Input
                  label="Имя отправителя"
                  value={settings.fromName}
                  onChange={(v: string) => updateSetting("fromName", v)}
                />
                <div className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg">
                  <span className="text-sm text-neutral-300">SSL/TLS</span>
                  <Toggle
                    checked={settings.smtpSecure}
                    onChange={(v) => updateSetting("smtpSecure", v)}
                  />
                </div>
              </div>
            )}
          </div>
        );
      case "notifications":
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Bell className="w-5 h-5" style={{ color: "#A855F7" }} />
              Уведомления
            </h3>
            <div className="space-y-2">
              {[
                {
                  key: "notifyOnUserCreate" as const,
                  label: "Создание пользователя",
                  desc: "При регистрации нового пользователя",
                },
                {
                  key: "notifyOnUserDelete" as const,
                  label: "Удаление пользователя",
                  desc: "При удалении учётной записи",
                },
                {
                  key: "notifyOnRoleChange" as const,
                  label: "Изменение роли",
                  desc: "При назначении/смене роли",
                },
                {
                  key: "notifyOnLoginFailure" as const,
                  label: "Ошибка входа",
                  desc: "При неудачной попытке авторизации",
                },
                {
                  key: "notifyOnSystemError" as const,
                  label: "Системная ошибка",
                  desc: "При критических ошибках",
                },
                {
                  key: "notifyOnBackupComplete" as const,
                  label: "Бэкап завершён",
                  desc: "После успешного резервного копирования",
                },
                {
                  key: "notifyOnSecurityAlert" as const,
                  label: "Оповещение безопасности",
                  desc: "При подозрительной активности",
                },
              ].map(({ key, label, desc }) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg"
                >
                  <div>
                    <div className="text-sm text-neutral-300">{label}</div>
                    <div className="text-xs text-neutral-500">{desc}</div>
                  </div>
                  <Toggle
                    checked={settings[key]}
                    onChange={(v) => updateSetting(key, v)}
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg">
              <div>
                <div className="text-sm text-neutral-300">Звук уведомлений</div>
                <div className="text-xs text-neutral-500">
                  Звуковой сигнал при новых уведомлениях
                </div>
              </div>
              <Toggle
                checked={settings.notificationSound}
                onChange={(v) => updateSetting("notificationSound", v)}
              />
            </div>
          </div>
        );
      case "appearance":
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Palette className="w-5 h-5" style={{ color: "#EC4899" }} />
              Внешний вид
            </h3>
            <div>
              <label className="block text-xs text-neutral-400 mb-2">
                Тема оформления
              </label>
              <div className="flex gap-3">
                {[
                  { value: "dark" as const, label: "Тёмная", icon: Moon },
                  { value: "light" as const, label: "Светлая", icon: Sun },
                  {
                    value: "system" as const,
                    label: "Системная",
                    icon: Laptop,
                  },
                ].map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    onClick={() => updateSetting("theme", value)}
                    className={`flex-1 p-3 rounded-lg border text-center transition-all ${settings.theme === value ? "border-red-600 bg-red-950/30" : "border-neutral-800 hover:border-neutral-700"}`}
                  >
                    <Icon className="w-5 h-5 mx-auto mb-1 text-neutral-400" />
                    <span className="text-xs text-neutral-300">{label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-2">
                Акцентный цвет
              </label>
              <div className="flex flex-wrap gap-2">
                {ACCENT_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => updateSetting("accentColor", color)}
                    className={`w-8 h-8 rounded-lg transition-all hover:scale-110 ${settings.accentColor === color ? "ring-2 ring-white scale-110" : ""}`}
                    style={{ background: color }}
                  />
                ))}
              </div>
            </div>
            <Select
              label="Размер шрифта"
              value={settings.fontSize}
              onChange={(v: any) => updateSetting("fontSize", v)}
              options={[
                { value: "small", label: "Мелкий" },
                { value: "medium", label: "Средний" },
                { value: "large", label: "Крупный" },
              ]}
            />
            <div className="space-y-2">
              {[
                { key: "animationsEnabled" as const, label: "Анимации" },
                { key: "compactMode" as const, label: "Компактный режим" },
                { key: "showSidebar" as const, label: "Боковая панель" },
              ].map(({ key, label }) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg"
                >
                  <span className="text-sm text-neutral-300">{label}</span>
                  <Toggle
                    checked={settings[key]}
                    onChange={(v) => updateSetting(key, v)}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      case "api":
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Server className="w-5 h-5" style={{ color: "#06B6D4" }} />
              API / Сеть
            </h3>
            <div className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg">
              <div>
                <div className="text-sm text-neutral-300">Rate Limiting</div>
                <div className="text-xs text-neutral-500">
                  Ограничение частоты запросов
                </div>
              </div>
              <Toggle
                checked={settings.enableRateLimiting}
                onChange={(v) => updateSetting("enableRateLimiting", v)}
              />
            </div>
            {settings.enableRateLimiting && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Окно (мин)"
                  value={settings.rateLimitWindow}
                  onChange={(v: string) =>
                    updateSetting("rateLimitWindow", parseInt(v) || 15)
                  }
                  type="number"
                />
                <Input
                  label="Макс. запросов"
                  value={settings.rateLimitMaxRequests}
                  onChange={(v: string) =>
                    updateSetting("rateLimitMaxRequests", parseInt(v) || 100)
                  }
                  type="number"
                />
              </div>
            )}
            <div className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg">
              <div>
                <div className="text-sm text-neutral-300">CORS</div>
                <div className="text-xs text-neutral-500">
                  Cross-Origin Resource Sharing
                </div>
              </div>
              <Toggle
                checked={settings.enableCors}
                onChange={(v) => updateSetting("enableCors", v)}
              />
            </div>
            {settings.enableCors && (
              <Input
                label="Разрешённые origins (через запятую)"
                value={settings.corsOrigins}
                onChange={(v: string) => updateSetting("corsOrigins", v)}
              />
            )}
            <div className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg">
              <span className="text-sm text-neutral-300">
                Сжатие ответов (gzip)
              </span>
              <Toggle
                checked={settings.enableCompression}
                onChange={(v) => updateSetting("enableCompression", v)}
              />
            </div>
            <Input
              label="Макс. размер тела запроса (MB)"
              value={settings.maxRequestBodySize}
              onChange={(v: string) =>
                updateSetting("maxRequestBodySize", parseInt(v) || 10)
              }
              type="number"
            />
          </div>
        );
      case "backup":
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Database className="w-5 h-5" style={{ color: "#F59E0B" }} />
              Резервное копирование
            </h3>
            <div className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg">
              <div>
                <div className="text-sm text-neutral-300">
                  Автоматический бэкап
                </div>
                <div className="text-xs text-neutral-500">
                  Периодическое резервное копирование
                </div>
              </div>
              <Toggle
                checked={settings.autoBackupEnabled}
                onChange={(v) => updateSetting("autoBackupEnabled", v)}
              />
            </div>
            {settings.autoBackupEnabled && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Частота"
                    value={settings.backupFrequency}
                    onChange={(v: string) =>
                      updateSetting("backupFrequency", v)
                    }
                    options={[
                      { value: "hourly", label: "Каждый час" },
                      { value: "daily", label: "Ежедневно" },
                      { value: "weekly", label: "Еженедельно" },
                      { value: "monthly", label: "Ежемесячно" },
                    ]}
                  />
                  <Input
                    label="Хранить (дней)"
                    value={settings.backupRetention}
                    onChange={(v: string) =>
                      updateSetting("backupRetention", parseInt(v) || 30)
                    }
                    type="number"
                  />
                  <Input
                    label="Путь"
                    value={settings.backupLocation}
                    onChange={(v: string) => updateSetting("backupLocation", v)}
                  />
                </div>
                <h4 className="text-sm font-medium text-neutral-300">
                  Что включать в бэкап
                </h4>
                <div className="space-y-2">
                  {[
                    {
                      key: "includeUsers" as const,
                      label: "Пользователи",
                      icon: User,
                    },
                    {
                      key: "includeRoles" as const,
                      label: "Роли",
                      icon: Shield,
                    },
                    {
                      key: "includeNotifications" as const,
                      label: "Уведомления",
                      icon: Bell,
                    },
                    { key: "includeLogs" as const, label: "Логи", icon: Clock },
                  ].map(({ key, label, icon: Icon }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 text-neutral-500" />
                        <span className="text-sm text-neutral-300">
                          {label}
                        </span>
                      </div>
                      <Toggle
                        checked={settings[key]}
                        onChange={(v) => updateSetting(key, v)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      case "maintenance":
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Zap className="w-5 h-5" style={{ color: "#EF4444" }} />
              Обслуживание
            </h3>
            <div className="flex items-center justify-between p-3 bg-red-950/30 border border-red-900/30 rounded-lg">
              <div>
                <div className="text-sm text-red-200">Режим обслуживания</div>
                <div className="text-xs text-red-400/60">
                  Блокирует доступ к системе для всех кроме админов
                </div>
              </div>
              <Toggle
                checked={settings.enableMaintenanceMode}
                onChange={(v) => updateSetting("enableMaintenanceMode", v)}
              />
            </div>
            {settings.enableMaintenanceMode && (
              <Input
                label="Сообщение для пользователей"
                value={settings.maintenanceMessage}
                onChange={(v: string) => updateSetting("maintenanceMessage", v)}
                placeholder="Система на обслуживании..."
              />
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Хранение логов (дней)"
                value={settings.logRetentionDays}
                onChange={(v: string) =>
                  updateSetting("logRetentionDays", parseInt(v) || 90)
                }
                type="number"
              />
              <Input
                label="Макс. записей логов"
                value={settings.maxLogEntries}
                onChange={(v: string) =>
                  updateSetting("maxLogEntries", parseInt(v) || 5000)
                }
                type="number"
              />
              <Input
                label="TTL кэша (сек)"
                value={settings.cacheTTL}
                onChange={(v: string) =>
                  updateSetting("cacheTTL", parseInt(v) || 3600)
                }
                type="number"
              />
            </div>
            <div className="flex items-center justify-between p-3 bg-neutral-900/30 rounded-lg">
              <div>
                <div className="text-sm text-neutral-300">Кэширование</div>
                <div className="text-xs text-neutral-500">
                  Кэширование запросов к БД
                </div>
              </div>
              <Toggle
                checked={settings.cacheEnabled}
                onChange={(v) => updateSetting("cacheEnabled", v)}
              />
            </div>
          </div>
        );
      default:
        return null;
    }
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
            <SettingsIcon className="w-6 h-6" style={{ color: "#6B7280" }} />
            <h1 className="text-xl font-bold text-white">Настройки</h1>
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
        <main className="p-4 relative z-10">
          {/* Success Banner */}
          {success && (
            <div className="mb-4 p-4 rounded-lg border border-green-900/40 bg-green-950/30 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <span className="text-green-200 text-sm flex-1">{success}</span>
              <button onClick={() => setSuccess(null)}>
                <X className="w-4 h-4 text-green-400" />
              </button>
            </div>
          )}

          <div className="flex gap-6">
            {/* Sidebar */}
            <div className="w-56 flex-shrink-0">
              <nav className="space-y-1">
                {tabs.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${activeTab === id ? "bg-neutral-900/50 text-white border border-neutral-800/50" : "text-neutral-400 hover:text-white hover:bg-neutral-900/30"}`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </nav>

              {/* Import/Export */}
              <div className="mt-6 p-3 bg-neutral-950/60 border border-neutral-800/50 rounded-lg space-y-2">
                <span className="text-xs text-neutral-500">
                  Импорт / Экспорт
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={exportSettings}
                    className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-neutral-900/50 text-xs text-neutral-300 hover:text-white border border-neutral-800"
                  >
                    <Download className="w-3 h-3" />
                    Экспорт
                  </button>
                  <label className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded bg-neutral-900/50 text-xs text-neutral-300 hover:text-white border border-neutral-800 cursor-pointer">
                    <Upload className="w-3 h-3" />
                    Импорт
                    <input
                      type="file"
                      accept=".json"
                      onChange={importSettings}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1">
              <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-6">
                {renderContent()}

                {/* Actions */}
                <div className="mt-8 pt-6 border-t border-neutral-800/50 flex items-center justify-between">
                  <button
                    onClick={resetSettings}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-neutral-400 hover:text-red-400 hover:bg-red-950/30 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Сбросить
                  </button>
                  <button
                    onClick={saveSettings}
                    className="flex items-center gap-2 px-6 py-2 rounded-lg text-white text-sm font-medium"
                    style={{ background: "#B91C1C" }}
                  >
                    <Save className="w-4 h-4" />
                    Сохранить
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
