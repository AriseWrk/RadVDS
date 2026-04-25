import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, User, Shield, Home } from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";
import { getRoleDisplayName } from "../../utils/roles";

interface GenericDashboardProps {
  role: string;
}

export function GenericDashboard({ role }: GenericDashboardProps) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (!user) {
    return null;
  }

  const displayName = getRoleDisplayName(role);

  return (
    <div className="relative min-h-screen bg-black">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <ParticleBackground />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(127, 29, 29, 0.08) 0%, rgba(0, 0, 0, 0.98) 60%)",
          zIndex: 1,
        }}
      />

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
        <header className="bg-neutral-950/70 backdrop-blur-2xl border-b border-neutral-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/dashboard/admin")}
                  className="p-2 rounded-lg hover:bg-neutral-800/50 transition-colors"
                  title="На главную"
                >
                  <Home className="w-5 h-5 text-neutral-400" />
                </button>
                <img
                  src="/logo-header.png"
                  alt="RADONEZH.DEV"
                  className="h-10 w-auto"
                />
                <div className="h-6 w-px bg-neutral-800" />
                <div>
                  <h1 className="text-lg font-semibold text-white">
                    {displayName}
                  </h1>
                  <p className="text-xs text-neutral-500">
                    Рабочее пространство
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
          {/* Welcome */}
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
                <div className="flex items-center gap-2 mt-1">
                  <Shield className="w-4 h-4 text-neutral-500" />
                  <p className="text-neutral-500 text-sm">{displayName}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Placeholder Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="card p-8 animate-slide-up text-center">
              <div
                className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                style={{ background: "rgba(127, 29, 29, 0.15)" }}
              >
                <Shield className="w-8 h-8" style={{ color: "#B91C1C" }} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Раздел в разработке
              </h3>
              <p className="text-sm text-neutral-500">
                Функционал для роли "{displayName}" скоро будет доступен
              </p>
            </div>

            <div className="card p-8 animate-slide-up text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center bg-neutral-900/50">
                <User className="w-8 h-8 text-neutral-600" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Ваш профиль
              </h3>
              <p className="text-sm text-neutral-500">{user.email}</p>
            </div>

            <div className="card p-8 animate-slide-up text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center bg-neutral-900/50">
                <Shield className="w-8 h-8 text-neutral-600" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Статус</h3>
              <p className="text-sm text-green-400">Онлайн</p>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="mt-12 py-6 border-t border-neutral-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs text-neutral-700">
              © 2026 RADONEZH.DEV — {displayName}
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
