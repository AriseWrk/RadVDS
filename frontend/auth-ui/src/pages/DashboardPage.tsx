import { useNavigate } from "react-router-dom";
import { LogOut, User, Mail, Calendar, Shield, Monitor } from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";

export function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (!user) {
    return null;
  }

  return (
    <div className="relative min-h-screen bg-black">
      {/* Particle Background */}
      <ParticleBackground />

      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(127, 29, 29, 0.08) 0%, rgba(0, 0, 0, 0.98) 60%)",
          zIndex: 1,
        }}
      />

      {/* Content */}
      <div className="relative" style={{ zIndex: 10 }}>
        {/* Header */}
        <header className="bg-neutral-950/70 backdrop-blur-2xl border-b border-neutral-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src="/logo-header.png"
                  alt="RADONEZH.DEV"
                  className="h-10 w-auto"
                />
                <div className="h-6 w-px bg-neutral-800" />
                <div>
                  <h1 className="text-lg font-semibold text-white">
                    Рабочая среда
                  </h1>
                  <p className="text-xs text-neutral-500">
                    Корпоративный портал
                  </p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="btn-secondary flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Выйти
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="card p-6 mb-8 animate-slide-up">
            <div className="flex items-center gap-4 mb-4">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%)",
                }}
              >
                <User className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Добро пожаловать, {user.username}!
                </h2>
                <p className="text-neutral-500 text-sm">
                  {user.email.split("@")[0]}
                  <span style={{ color: "#991B1B" }}>@RADONEZH.DEV</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-neutral-500">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>
                Статус: <span className="text-green-400">Онлайн</span>
              </span>
              <span className="mx-2">•</span>
              <span>
                Последний вход: <span className="text-white">Только что</span>
              </span>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* User Details Card */}
            <div className="card p-6 animate-slide-up">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ background: "rgba(127, 29, 29, 0.2)" }}
                >
                  <User className="w-6 h-6" style={{ color: "#B91C1C" }} />
                </div>
                <h3 className="text-lg font-semibold text-white">Профиль</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-neutral-600 uppercase tracking-wide mb-1">
                    Email
                  </p>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-neutral-500" />
                    <p className="text-white font-medium text-sm">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-neutral-600 uppercase tracking-wide mb-1">
                    Дата регистрации
                  </p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-neutral-500" />
                    <p className="text-white font-medium text-sm">
                      {new Date(user.created_at).toLocaleDateString("ru-RU", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-neutral-600 uppercase tracking-wide mb-1">
                    Статус аккаунта
                  </p>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                      user.is_active
                        ? "bg-green-500/10 text-green-400 border border-green-500/20"
                        : "bg-red-500/10 text-red-400 border border-red-500/20"
                    }`}
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${user.is_active ? "bg-green-400" : "bg-red-400"}`}
                    />
                    {user.is_active ? "Активен" : "Неактивен"}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="card p-6 animate-slide-up">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ background: "rgba(127, 29, 29, 0.2)" }}
                >
                  <Monitor className="w-6 h-6" style={{ color: "#B91C1C" }} />
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Рабочее пространство
                </h3>
              </div>

              <div className="space-y-3">
                <div className="p-3 bg-neutral-900/30 rounded-xl border border-neutral-800/30 hover:border-red-900/40 transition-all cursor-pointer group">
                  <p className="text-white font-medium text-sm group-hover:text-red-400 transition-colors">
                    Документы
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Файлы и материалы
                  </p>
                </div>

                <div className="p-3 bg-neutral-900/30 rounded-xl border border-neutral-800/30 hover:border-red-900/40 transition-all cursor-pointer group">
                  <p className="text-white font-medium text-sm group-hover:text-red-400 transition-colors">
                    Команда
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Коллеги и контакты
                  </p>
                </div>

                <div className="p-3 bg-neutral-900/30 rounded-xl border border-neutral-800/30 hover:border-red-900/40 transition-all cursor-pointer group">
                  <p className="text-white font-medium text-sm group-hover:text-red-400 transition-colors">
                    Задачи
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Текущие проекты
                  </p>
                </div>

                <div className="p-3 bg-neutral-900/30 rounded-xl border border-neutral-800/30 hover:border-red-900/40 transition-all cursor-pointer group">
                  <p className="text-white font-medium text-sm group-hover:text-red-400 transition-colors">
                    Аналитика
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Отчеты и метрики
                  </p>
                </div>
              </div>
            </div>

            {/* Security Status Card */}
            <div className="card p-6 animate-slide-up">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center"
                  style={{ background: "rgba(34, 197, 94, 0.15)" }}
                >
                  <Shield className="w-6 h-6 text-green-500" />
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Безопасность
                </h3>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-2">
                  <span className="text-sm text-neutral-500">Сессия</span>
                  <span className="text-sm text-green-400 font-medium">
                    Активна
                  </span>
                </div>

                <div className="flex items-center justify-between p-2">
                  <span className="text-sm text-neutral-500">Устройство</span>
                  <span className="text-sm text-white">1</span>
                </div>

                <div className="flex items-center justify-between p-2">
                  <span className="text-sm text-neutral-500">Шифрование</span>
                  <span className="text-sm" style={{ color: "#B91C1C" }}>
                    256-bit
                  </span>
                </div>

                <div className="pt-2 border-t border-neutral-800/50">
                  <button
                    className="text-sm hover:text-red-400 transition-colors"
                    style={{ color: "#991B1B" }}
                  >
                    Управление сессиями →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Coming Soon Section */}
          <div className="mt-8 card p-6 animate-slide-up">
            <h3 className="text-xl font-bold text-white mb-2">
              Скоро будет доступно
            </h3>
            <p className="text-sm text-neutral-500 mb-4">
              Новые функции для вашей работы
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-neutral-900/30 rounded-xl border border-neutral-800/30">
                <p className="text-white font-medium mb-1">Интеграции</p>
                <p className="text-sm text-neutral-500">API и webhook'и</p>
              </div>

              <div className="p-4 bg-neutral-900/30 rounded-xl border border-neutral-800/30">
                <p className="text-white font-medium mb-1">Мессенджер</p>
                <p className="text-sm text-neutral-500">Внутренний чат</p>
              </div>

              <div className="p-4 bg-neutral-900/30 rounded-xl border border-neutral-800/30">
                <p className="text-white font-medium mb-1">Календарь</p>
                <p className="text-sm text-neutral-500">Планирование встреч</p>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="mt-12 py-6 border-t border-neutral-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs text-neutral-700">
              © 2026 RADONEZH.DEV — Корпоративная рабочая среда
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
