import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Archive,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Database,
  Download,
  FileArchive,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HardDrive,
  Home,
  LifeBuoy,
  LogOut,
  RefreshCw,
  Search,
  ServerCrash,
  Shield,
  Star,
  Upload,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { LeftSidebar } from "../../components/LeftSidebar";
import { ParticleBackground } from "../../components/ParticleBackground";
import { WaterTile } from "../../components/WaterTile";

type StorageView = "overview" | "files" | "backups";
type FileCategory = "docs" | "media" | "archive" | "code";
type FileStatus = "active" | "archived" | "review";
type BackupStatus = "completed" | "running" | "failed";

interface StorageFile {
  id: string;
  name: string;
  category: FileCategory;
  size: string;
  owner: string;
  zone: string;
  updatedAt: string;
  status: FileStatus;
  pinned: boolean;
  downloads: number;
}

interface BackupItem {
  id: string;
  name: string;
  scope: string;
  createdAt: string;
  size: string;
  retentionDays: number;
  location: string;
  status: BackupStatus;
  integrity: number;
}

interface BackupSettingsSnapshot {
  autoBackupEnabled: boolean;
  backupFrequency: string;
  backupRetention: number;
  backupLocation: string;
}

const STORAGE_FILES_KEY = "ariselit-storage-files";
const STORAGE_BACKUPS_KEY = "ariselit-storage-backups";
const SETTINGS_KEY = "ariselit-settings";

const DEFAULT_SETTINGS: BackupSettingsSnapshot = {
  autoBackupEnabled: true,
  backupFrequency: "daily",
  backupRetention: 30,
  backupLocation: "/backups",
};

const INITIAL_FILES: StorageFile[] = [
  {
    id: "file-1",
    name: "contractors_2026.xlsx",
    category: "docs",
    size: "18.4 MB",
    owner: "Финансовый отдел",
    zone: "Shared / Accounting",
    updatedAt: "19.04.2026 18:20",
    status: "active",
    pinned: true,
    downloads: 42,
  },
  {
    id: "file-2",
    name: "warehouse-zones-v4.dwg",
    category: "code",
    size: "72.8 MB",
    owner: "Проектировщик",
    zone: "Projects / Warehouse",
    updatedAt: "19.04.2026 16:42",
    status: "review",
    pinned: false,
    downloads: 17,
  },
  {
    id: "file-3",
    name: "incident-report-mar.pdf",
    category: "docs",
    size: "3.1 MB",
    owner: "Служба безопасности",
    zone: "Restricted / Incidents",
    updatedAt: "18.04.2026 21:05",
    status: "active",
    pinned: false,
    downloads: 8,
  },
  {
    id: "file-4",
    name: "brand-assets-q2.zip",
    category: "archive",
    size: "248 MB",
    owner: "Маркетинг",
    zone: "Shared / Media",
    updatedAt: "18.04.2026 14:11",
    status: "archived",
    pinned: false,
    downloads: 31,
  },
  {
    id: "file-5",
    name: "landing-animation.mov",
    category: "media",
    size: "1.2 GB",
    owner: "Дизайн",
    zone: "Media / Releases",
    updatedAt: "17.04.2026 10:32",
    status: "active",
    pinned: true,
    downloads: 12,
  },
  {
    id: "file-6",
    name: "edge-proxy.config.ts",
    category: "code",
    size: "980 KB",
    owner: "DevOps",
    zone: "Infra / Gateway",
    updatedAt: "16.04.2026 23:48",
    status: "review",
    pinned: false,
    downloads: 64,
  },
];

const INITIAL_BACKUPS: BackupItem[] = [
  {
    id: "backup-1",
    name: "full-prod-2026-04-19",
    scope: "Auth + Gateway + Frontend",
    createdAt: "19.04.2026 03:00",
    size: "12.4 GB",
    retentionDays: 30,
    location: "s3://ariselit/prod/daily",
    status: "completed",
    integrity: 99,
  },
  {
    id: "backup-2",
    name: "db-core-2026-04-19",
    scope: "PostgreSQL cluster",
    createdAt: "19.04.2026 01:30",
    size: "4.7 GB",
    retentionDays: 14,
    location: "s3://ariselit/db/nightly",
    status: "completed",
    integrity: 100,
  },
  {
    id: "backup-3",
    name: "media-cold-2026-04-18",
    scope: "Storage / Media archive",
    createdAt: "18.04.2026 22:15",
    size: "38.2 GB",
    retentionDays: 90,
    location: "cold://archive/media",
    status: "failed",
    integrity: 72,
  },
  {
    id: "backup-4",
    name: "manual-hotfix-rollback",
    scope: "Gateway rollback snapshot",
    createdAt: "18.04.2026 17:02",
    size: "1.1 GB",
    retentionDays: 7,
    location: "s3://ariselit/hotfix",
    status: "running",
    integrity: 81,
  },
];

const viewTiles = [
  {
    id: "files" as const,
    title: "Файлы",
    subtitle: "Поиск, просмотр и управление",
    color: "#8B5CF6",
    status: "online" as const,
  },
  {
    id: "backups" as const,
    title: "Бэкапы",
    subtitle: "Резервные копии и восстановление",
    color: "#0EA5E9",
    status: "online" as const,
  },
];

const categoryOptions: Array<{
  value: "all" | FileCategory;
  label: string;
}> = [
  { value: "all", label: "Все категории" },
  { value: "docs", label: "Документы" },
  { value: "media", label: "Медиа" },
  { value: "archive", label: "Архивы" },
  { value: "code", label: "Конфиги / код" },
];

const fileStatusLabels: Record<FileStatus, string> = {
  active: "Активен",
  archived: "Архив",
  review: "На проверке",
};

const backupStatusLabels: Record<BackupStatus, string> = {
  completed: "Готов",
  running: "В процессе",
  failed: "Ошибка",
};

function parseLocalStorage<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getFileIcon(category: FileCategory) {
  switch (category) {
    case "docs":
      return FileSpreadsheet;
    case "media":
      return FolderOpen;
    case "archive":
      return FileArchive;
    case "code":
      return FileCode2;
    default:
      return FileText;
  }
}

function statusBadgeClass(status: FileStatus) {
  switch (status) {
    case "active":
      return "border-emerald-900/50 bg-emerald-950/30 text-emerald-300";
    case "review":
      return "border-amber-900/50 bg-amber-950/30 text-amber-300";
    case "archived":
      return "border-neutral-800 bg-neutral-950/50 text-neutral-400";
    default:
      return "border-neutral-800 bg-neutral-950/50 text-neutral-400";
  }
}

function backupBadgeClass(status: BackupStatus) {
  switch (status) {
    case "completed":
      return "border-cyan-900/50 bg-cyan-950/30 text-cyan-300";
    case "running":
      return "border-blue-900/50 bg-blue-950/30 text-blue-300";
    case "failed":
      return "border-red-900/50 bg-red-950/30 text-red-300";
    default:
      return "border-neutral-800 bg-neutral-950/50 text-neutral-400";
  }
}

export function StorageDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeView, setActiveView] = useState<StorageView>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [fileCategory, setFileCategory] = useState<"all" | FileCategory>("all");
  const [files, setFiles] = useState<StorageFile[]>(INITIAL_FILES);
  const [backups, setBackups] = useState<BackupItem[]>(INITIAL_BACKUPS);
  const [selectedFileId, setSelectedFileId] = useState<string>(
    INITIAL_FILES[0]?.id ?? "",
  );
  const [banner, setBanner] = useState<string | null>(null);
  const [settingsSnapshot, setSettingsSnapshot] =
    useState<BackupSettingsSnapshot>(DEFAULT_SETTINGS);

  useEffect(() => {
    setFiles(parseLocalStorage(STORAGE_FILES_KEY, INITIAL_FILES));
    setBackups(parseLocalStorage(STORAGE_BACKUPS_KEY, INITIAL_BACKUPS));
    setSettingsSnapshot(
      parseLocalStorage<BackupSettingsSnapshot>(SETTINGS_KEY, DEFAULT_SETTINGS),
    );
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_FILES_KEY, JSON.stringify(files));
  }, [files]);

  useEffect(() => {
    localStorage.setItem(STORAGE_BACKUPS_KEY, JSON.stringify(backups));
  }, [backups]);

  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      const matchesQuery =
        file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.zone.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        fileCategory === "all" ? true : file.category === fileCategory;

      return matchesQuery && matchesCategory;
    });
  }, [fileCategory, files, searchQuery]);

  const selectedFile = useMemo(
    () => files.find((file) => file.id === selectedFileId) ?? filteredFiles[0],
    [files, filteredFiles, selectedFileId],
  );

  const totalDownloads = useMemo(
    () => files.reduce((sum, file) => sum + file.downloads, 0),
    [files],
  );

  const pinnedFiles = useMemo(
    () => files.filter((file) => file.pinned).length,
    [files],
  );

  const healthyBackups = useMemo(
    () => backups.filter((backup) => backup.status === "completed").length,
    [backups],
  );

  const averageIntegrity = useMemo(() => {
    if (backups.length === 0) return 0;
    return Math.round(
      backups.reduce((sum, backup) => sum + backup.integrity, 0) /
        backups.length,
    );
  }, [backups]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const showBanner = (message: string) => {
    setBanner(message);
    window.setTimeout(() => setBanner(null), 2600);
  };

  const handleUploadMock = () => {
    const nextFile: StorageFile = {
      id: `file-${Date.now()}`,
      name: `upload-${new Date().toISOString().slice(11, 19).replaceAll(":", "-")}.zip`,
      category: "archive",
      size: "156 MB",
      owner: user?.username ?? "Developer",
      zone: "Uploads / Manual",
      updatedAt: new Date().toLocaleString("ru-RU"),
      status: "review",
      pinned: false,
      downloads: 0,
    };

    setFiles((prev) => [nextFile, ...prev]);
    setSelectedFileId(nextFile.id);
    setActiveView("files");
    showBanner("Файл загружен в staging-зону и отправлен на проверку.");
  };

  const togglePinned = (fileId: string) => {
    setFiles((prev) =>
      prev.map((file) =>
        file.id === fileId ? { ...file, pinned: !file.pinned } : file,
      ),
    );
  };

  const archiveFile = (fileId: string) => {
    setFiles((prev) =>
      prev.map((file) =>
        file.id === fileId ? { ...file, status: "archived" } : file,
      ),
    );
    showBanner("Файл переведён в архивный слой хранения.");
  };

  const markReviewed = (fileId: string) => {
    setFiles((prev) =>
      prev.map((file) =>
        file.id === fileId ? { ...file, status: "active" } : file,
      ),
    );
    showBanner("Файл опубликован и доступен в активном контуре.");
  };

  const incrementDownloads = (fileId: string) => {
    setFiles((prev) =>
      prev.map((file) =>
        file.id === fileId ? { ...file, downloads: file.downloads + 1 } : file,
      ),
    );
    showBanner("Сформирована защищённая ссылка на скачивание.");
  };

  const createManualBackup = () => {
    const createdAt = new Date().toLocaleString("ru-RU");
    const newBackup: BackupItem = {
      id: `backup-${Date.now()}`,
      name: `manual-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}`,
      scope: "Manual snapshot / critical services",
      createdAt,
      size: "2.4 GB",
      retentionDays: settingsSnapshot.backupRetention,
      location: settingsSnapshot.backupLocation,
      status: "running",
      integrity: 85,
    };

    setBackups((prev) => [newBackup, ...prev]);
    setActiveView("backups");
    showBanner("Создан новый бэкап. Проверка целостности уже запущена.");

    window.setTimeout(() => {
      setBackups((prev) =>
        prev.map((backup) =>
          backup.id === newBackup.id
            ? { ...backup, status: "completed", integrity: 100 }
            : backup,
        ),
      );
    }, 1400);
  };

  const verifyBackup = (backupId: string) => {
    setBackups((prev) =>
      prev.map((backup) =>
        backup.id === backupId
          ? {
              ...backup,
              status: "completed",
              integrity: Math.min(100, backup.integrity + 8),
            }
          : backup,
      ),
    );
    showBanner(
      "Бэкап прогнан через контрольную проверку и отмечен как валидный.",
    );
  };

  const restoreBackup = (backupId: string) => {
    const backup = backups.find((item) => item.id === backupId);
    if (!backup) return;

    showBanner(`Подготовлен план восстановления из снимка ${backup.name}.`);
  };

  const removeFailedBackup = (backupId: string) => {
    setBackups((prev) => prev.filter((backup) => backup.id !== backupId));
    showBanner("Проблемный снимок удалён из очереди хранения.");
  };

  if (!user) {
    return null;
  }

  return (
    <div className="relative min-h-screen bg-black">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <ParticleBackground />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at top right, rgba(139, 92, 246, 0.16) 0%, rgba(0, 0, 0, 0) 30%), radial-gradient(circle at bottom left, rgba(14, 165, 233, 0.14) 0%, rgba(0, 0, 0, 0) 28%)",
          zIndex: 1,
        }}
      />

      <LeftSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div
        className="relative transition-all duration-300"
        style={{ zIndex: 10, marginLeft: sidebarCollapsed ? "70px" : "260px" }}
      >
        <header className="border-b border-neutral-800/50 bg-neutral-950/70 backdrop-blur-2xl">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/dashboard/admin")}
                  className="rounded-lg p-2 transition-colors hover:bg-neutral-800/50"
                  title="На главную"
                >
                  <Home className="h-5 w-5 text-neutral-400" />
                </button>
                <img
                  src="/logo-header.png"
                  alt="RADONEZH.DEV"
                  className="h-10 w-auto"
                />
                <div className="h-6 w-px bg-neutral-800" />
                <div>
                  <h1 className="text-lg font-semibold text-white">
                    Хранилище
                  </h1>
                  <p className="text-xs text-neutral-500">
                    Файлы, резервные копии и восстановление контуров
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden rounded-xl border border-violet-900/60 bg-violet-950/20 px-3 py-2 text-sm text-violet-300 md:block">
                  {user.username}
                </div>
                <button
                  onClick={handleLogout}
                  className="btn-secondary flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Выйти
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {banner && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-cyan-900/40 bg-cyan-950/25 px-4 py-3 text-sm text-cyan-100">
              <CheckCircle2 className="h-4 w-4 text-cyan-300" />
              <span>{banner}</span>
            </div>
          )}

          <section className="mb-8 rounded-3xl border border-violet-900/30 bg-gradient-to-br from-violet-950/30 via-neutral-950/80 to-black p-6">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-900/40 bg-violet-950/20 px-3 py-1 text-xs font-medium text-violet-300">
                  <Shield className="h-3.5 w-3.5" />
                  Storage Control Plane
                </div>
                <h2 className="text-3xl font-bold text-white">
                  Централизованное управление файлами и backup-слоем
                </h2>
                <p className="mt-2 max-w-3xl text-sm text-neutral-400">
                  Панель для безопасного хранения рабочих файлов, мониторинга
                  резервных копий и запуска ручных операций восстановления.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Файлов</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {files.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Pinned</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {pinnedFiles}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Валидных бэкапов</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {healthyBackups}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-800 bg-black/30 px-4 py-3">
                  <p className="text-xs text-neutral-500">Integrity</p>
                  <p className="mt-1 text-2xl font-semibold text-white">
                    {averageIntegrity}%
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {viewTiles.map((tile, index) => (
              <div
                key={tile.id}
                className="animate-slide-up"
                style={{
                  animationDelay: `${index * 0.05}s`,
                  animationFillMode: "backwards",
                }}
                onClick={() => setActiveView(tile.id)}
              >
                <div
                  className="rounded-[24px] transition-all duration-200"
                  style={{
                    outline:
                      activeView === tile.id
                        ? `2px solid ${tile.color}`
                        : "2px solid transparent",
                    outlineOffset: "3px",
                  }}
                >
                  <WaterTile
                    icon={tile.id === "files" ? HardDrive : Database}
                    title={tile.title}
                    subtitle={tile.subtitle}
                    color={tile.color}
                    status={tile.status}
                  />
                </div>
              </div>
            ))}
          </section>

          <section className="mb-8 grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
            <div className="card p-6 animate-slide-up">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    {activeView === "backups"
                      ? "Backup-операции"
                      : activeView === "files"
                        ? "Файловый контур"
                        : "Обзор хранилища"}
                  </h3>
                  <p className="mt-1 text-sm text-neutral-500">
                    {activeView === "backups"
                      ? "Контроль снимков, восстановления и политики хранения."
                      : activeView === "files"
                        ? "Поиск, публикация, архивирование и выдача ссылок."
                        : "Ключевые показатели storage-контура за текущую смену."}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleUploadMock}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Загрузить
                  </button>
                  <button
                    onClick={createManualBackup}
                    className="btn-primary flex items-center gap-2"
                    style={{
                      background:
                        "linear-gradient(135deg, #4C1D95 0%, #7C3AED 50%, #0EA5E9 100%)",
                      boxShadow: "0 4px 20px rgba(124, 58, 237, 0.28)",
                    }}
                  >
                    <Database className="h-4 w-4" />
                    Ручной бэкап
                  </button>
                </div>
              </div>

              {activeView !== "backups" && (
                <>
                  <div className="mb-5 grid gap-3 lg:grid-cols-[1fr_220px]">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                      <input
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Поиск по имени, владельцу или зоне хранения"
                        className="input-field pl-11"
                      />
                    </div>

                    <select
                      value={fileCategory}
                      onChange={(event) =>
                        setFileCategory(
                          event.target.value as "all" | FileCategory,
                        )
                      }
                      className="input-field"
                    >
                      {categoryOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                          className="bg-neutral-950"
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-3">
                    {filteredFiles.map((file) => {
                      const Icon = getFileIcon(file.category);

                      return (
                        <button
                          key={file.id}
                          onClick={() => {
                            setSelectedFileId(file.id);
                            setActiveView("files");
                          }}
                          className={`rounded-2xl border p-4 text-left transition-all ${
                            selectedFile?.id === file.id
                              ? "border-violet-500/60 bg-violet-950/20"
                              : "border-neutral-800 bg-neutral-950/40 hover:border-neutral-700 hover:bg-neutral-900/60"
                          }`}
                        >
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex items-start gap-4">
                              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
                                <Icon className="h-5 w-5" />
                              </div>

                              <div>
                                <div className="mb-2 flex flex-wrap items-center gap-2">
                                  <p className="font-medium text-white">
                                    {file.name}
                                  </p>
                                  <span
                                    className={`rounded-full border px-2.5 py-1 text-xs ${statusBadgeClass(file.status)}`}
                                  >
                                    {fileStatusLabels[file.status]}
                                  </span>
                                  {file.pinned && (
                                    <span className="rounded-full border border-violet-900/40 bg-violet-950/30 px-2.5 py-1 text-xs text-violet-300">
                                      Pinned
                                    </span>
                                  )}
                                </div>

                                <p className="text-sm text-neutral-500">
                                  {file.owner} · {file.zone}
                                </p>
                                <p className="mt-1 text-xs text-neutral-600">
                                  {file.updatedAt} · {file.size} ·{" "}
                                  {file.downloads} скачиваний
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={(event) => {
                                  event.stopPropagation();
                                  togglePinned(file.id);
                                }}
                                className="rounded-xl border border-neutral-800 bg-black/30 px-3 py-2 text-sm text-neutral-300 transition-colors hover:bg-neutral-900"
                              >
                                <span className="flex items-center gap-2">
                                  <Star className="h-4 w-4" />
                                  {file.pinned ? "Открепить" : "В избранное"}
                                </span>
                              </button>
                              <button
                                onClick={(event) => {
                                  event.stopPropagation();
                                  incrementDownloads(file.id);
                                }}
                                className="rounded-xl border border-neutral-800 bg-black/30 px-3 py-2 text-sm text-neutral-300 transition-colors hover:bg-neutral-900"
                              >
                                <span className="flex items-center gap-2">
                                  <Download className="h-4 w-4" />
                                  Скачать
                                </span>
                              </button>
                            </div>
                          </div>
                        </button>
                      );
                    })}

                    {filteredFiles.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-neutral-800 bg-neutral-950/30 px-5 py-10 text-center">
                        <p className="text-sm text-neutral-400">
                          Ничего не найдено по текущему фильтру.
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeView === "backups" && (
                <div className="grid gap-4">
                  {backups.map((backup) => (
                    <div
                      key={backup.id}
                      className="rounded-2xl border border-neutral-800 bg-neutral-950/50 p-4"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <p className="font-medium text-white">
                              {backup.name}
                            </p>
                            <span
                              className={`rounded-full border px-2.5 py-1 text-xs ${backupBadgeClass(backup.status)}`}
                            >
                              {backupStatusLabels[backup.status]}
                            </span>
                          </div>

                          <p className="text-sm text-neutral-400">
                            {backup.scope}
                          </p>
                          <p className="mt-2 text-xs text-neutral-600">
                            {backup.createdAt} · {backup.location}
                          </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="rounded-xl border border-neutral-800 bg-black/30 px-3 py-2">
                            <p className="text-xs text-neutral-500">Размер</p>
                            <p className="mt-1 text-sm font-medium text-white">
                              {backup.size}
                            </p>
                          </div>
                          <div className="rounded-xl border border-neutral-800 bg-black/30 px-3 py-2">
                            <p className="text-xs text-neutral-500">
                              Retention
                            </p>
                            <p className="mt-1 text-sm font-medium text-white">
                              {backup.retentionDays} дней
                            </p>
                          </div>
                          <div className="rounded-xl border border-neutral-800 bg-black/30 px-3 py-2">
                            <p className="text-xs text-neutral-500">
                              Integrity
                            </p>
                            <p className="mt-1 text-sm font-medium text-white">
                              {backup.integrity}%
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          onClick={() => verifyBackup(backup.id)}
                          className="rounded-xl border border-neutral-800 bg-black/30 px-3 py-2 text-sm text-neutral-300 transition-colors hover:bg-neutral-900"
                        >
                          <span className="flex items-center gap-2">
                            <RefreshCw className="h-4 w-4" />
                            Проверить
                          </span>
                        </button>
                        <button
                          onClick={() => restoreBackup(backup.id)}
                          className="rounded-xl border border-neutral-800 bg-black/30 px-3 py-2 text-sm text-neutral-300 transition-colors hover:bg-neutral-900"
                        >
                          <span className="flex items-center gap-2">
                            <LifeBuoy className="h-4 w-4" />
                            Восстановить
                          </span>
                        </button>
                        {backup.status === "failed" && (
                          <button
                            onClick={() => removeFailedBackup(backup.id)}
                            className="rounded-xl border border-red-900/50 bg-red-950/20 px-3 py-2 text-sm text-red-200 transition-colors hover:bg-red-950/30"
                          >
                            <span className="flex items-center gap-2">
                              <ServerCrash className="h-4 w-4" />
                              Удалить ошибочный
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card p-6 animate-slide-up">
              <h3 className="mb-5 text-lg font-semibold text-white">
                Инспектор контура
              </h3>

              {activeView === "backups" ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
                    <p className="text-xs text-neutral-500">Автобэкап</p>
                    <p className="mt-1 text-lg font-semibold text-white">
                      {settingsSnapshot.autoBackupEnabled
                        ? "Включён"
                        : "Выключен"}
                    </p>
                    <p className="mt-2 text-xs text-neutral-600">
                      Частота: {settingsSnapshot.backupFrequency} · Retention:{" "}
                      {settingsSnapshot.backupRetention} дней
                    </p>
                  </div>

                  <div className="rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
                    <p className="text-xs text-neutral-500">Локация хранения</p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {settingsSnapshot.backupLocation}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
                    <p className="text-xs text-neutral-500">
                      Последняя операция
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {backups[0]?.name ?? "Нет данных"}
                    </p>
                    <p className="mt-1 text-xs text-neutral-600">
                      {backups[0]?.createdAt ?? "—"}
                    </p>
                  </div>

                  <button
                    onClick={() => navigate("/dashboard/admin/settings")}
                    className="btn-secondary flex w-full items-center justify-between"
                  >
                    <span>Открыть системные настройки</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedFile ? (
                    <>
                      <div className="rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
                        <p className="text-xs text-neutral-500">
                          Выбранный файл
                        </p>
                        <p className="mt-1 text-lg font-semibold text-white">
                          {selectedFile.name}
                        </p>
                        <p className="mt-2 text-xs text-neutral-600">
                          {selectedFile.zone}
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
                          <p className="text-xs text-neutral-500">Размер</p>
                          <p className="mt-1 text-sm font-medium text-white">
                            {selectedFile.size}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
                          <p className="text-xs text-neutral-500">Обновлён</p>
                          <p className="mt-1 text-sm font-medium text-white">
                            {selectedFile.updatedAt}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <button
                          onClick={() => incrementDownloads(selectedFile.id)}
                          className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                        >
                          <div>
                            <p className="font-medium text-white">
                              Выдать ссылку на скачивание
                            </p>
                            <p className="text-xs text-neutral-500">
                              Безопасная временная ссылка на 15 минут
                            </p>
                          </div>
                          <Download className="h-5 w-5 text-violet-400" />
                        </button>

                        <button
                          onClick={() => togglePinned(selectedFile.id)}
                          className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                        >
                          <div>
                            <p className="font-medium text-white">
                              {selectedFile.pinned
                                ? "Убрать из избранного"
                                : "Закрепить файл"}
                            </p>
                            <p className="text-xs text-neutral-500">
                              Быстрый доступ на главной панели хранилища
                            </p>
                          </div>
                          <Star className="h-5 w-5 text-amber-400" />
                        </button>

                        {selectedFile.status === "review" ? (
                          <button
                            onClick={() => markReviewed(selectedFile.id)}
                            className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                          >
                            <div>
                              <p className="font-medium text-white">
                                Опубликовать после ревью
                              </p>
                              <p className="text-xs text-neutral-500">
                                Перевести файл в активный контур
                              </p>
                            </div>
                            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                          </button>
                        ) : (
                          <button
                            onClick={() => archiveFile(selectedFile.id)}
                            className="flex w-full items-center justify-between rounded-2xl border border-neutral-800 bg-neutral-950/60 px-4 py-3 text-left transition-colors hover:bg-neutral-900"
                          >
                            <div>
                              <p className="font-medium text-white">
                                Перевести в архив
                              </p>
                              <p className="text-xs text-neutral-500">
                                Снизить нагрузку на горячее хранилище
                              </p>
                            </div>
                            <Archive className="h-5 w-5 text-neutral-300" />
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-neutral-800 bg-neutral-950/30 px-5 py-10 text-center">
                      <p className="text-sm text-neutral-400">
                        Выберите файл, чтобы увидеть детали.
                      </p>
                    </div>
                  )}

                  <div className="rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
                    <p className="text-xs text-neutral-500">Всего скачиваний</p>
                    <p className="mt-1 text-2xl font-semibold text-white">
                      {totalDownloads}
                    </p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-neutral-600">
                      <Clock3 className="h-3.5 w-3.5" />
                      За текущий рабочий цикл
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>

        <footer className="mt-12 border-t border-neutral-800/50 py-6">
          <div className="mx-auto max-w-7xl px-4 text-center text-xs text-neutral-700 sm:px-6 lg:px-8">
            © 2026 RADONEZH.DEV — Storage Control
          </div>
        </footer>
      </div>
    </div>
  );
}
