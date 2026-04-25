import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  BookOpen,
  FileText,
  Clipboard,
  GraduationCap,
  Home,
  User,
  LogOut,
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { WaterFlowBackground } from "../../components/WaterFlowBackground";
import { LeftSidebar } from "../../components/LeftSidebar";

export function TrainingDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [activeTab, setActiveTab] = useState<
    "tests" | "rules" | "docs" | "cases" | "materials"
  >("tests");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const tabs = [
    { id: "tests", label: "Тесты", icon: Clipboard },
    { id: "rules", label: "Правила", icon: BookOpen },
    { id: "docs", label: "Нормативная документация", icon: FileText },
    { id: "cases", label: "Случаи из практики", icon: GraduationCap },
    { id: "materials", label: "Учебные пособия", icon: Plus },
  ];

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <WaterFlowBackground />
      <ParticleBackground />

      <LeftSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div
        className="relative transition-all duration-300"
        style={{ zIndex: 10, marginLeft: sidebarCollapsed ? "70px" : "260px" }}
      >
        <header className="sticky top-0 h-16 bg-neutral-950/70 backdrop-blur-2xl border-b border-neutral-800/50 flex items-center justify-between px-6 z-40">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/dashboard/admin")}
              className="p-2 rounded-lg hover:bg-neutral-800/50 transition-colors"
              title="На главную"
            >
              <Home className="w-5 h-5 text-neutral-400" />
            </button>
            <BookOpen className="w-6 h-6" style={{ color: "#B91C1C" }} />
            <h1 className="text-xl font-bold text-white">ОБУЧЕНИЕ</h1>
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

        <main className="p-6 relative z-10 space-y-6">
          <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-4">
              {tabs.map((t) => {
                const Icon = t.icon as any;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id as any)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${activeTab === t.id ? "bg-red-600 text-white" : "text-neutral-400 hover:text-white hover:bg-neutral-900/30"}`}
                  >
                    <Icon className="w-4 h-4" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div>
              {activeTab === "tests" && (
                <section>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Тесты
                  </h3>
                  <p className="text-sm text-neutral-400 mb-3">
                    Список доступных тестов для сотрудников, результаты и
                    управление.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 bg-neutral-900/30 rounded-lg border border-neutral-800/30">
                      Шаблон теста: Вводный тест по безопасности
                    </div>
                    <div className="p-3 bg-neutral-900/30 rounded-lg border border-neutral-800/30">
                      Шаблон теста: Работа с документами
                    </div>
                  </div>
                </section>
              )}

              {activeTab === "rules" && (
                <section>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Правила
                  </h3>
                  <p className="text-sm text-neutral-400 mb-3">
                    Внутренние правила и регламенты, доступные для просмотра и
                    редактирования.
                  </p>
                  <div className="space-y-3">
                    <div className="p-3 bg-neutral-900/30 rounded-lg border">
                      Правило: Политика доступа к данным
                    </div>
                    <div className="p-3 bg-neutral-900/30 rounded-lg border">
                      Правило: Порядок работы с личными данными
                    </div>
                  </div>
                </section>
              )}

              {activeTab === "docs" && (
                <section>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Нормативная документация
                  </h3>
                  <p className="text-sm text-neutral-400 mb-3">
                    Сбор нормативных актов и официальных документов.
                  </p>
                  <div className="space-y-3">
                    <div className="p-3 bg-neutral-900/30 rounded-lg border">
                      DOC-001: Положение об охране труда
                    </div>
                    <div className="p-3 bg-neutral-900/30 rounded-lg border">
                      DOC-002: Инструкция по электробезопасности
                    </div>
                  </div>
                </section>
              )}

              {activeTab === "cases" && (
                <section>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Случаи из практики
                  </h3>
                  <p className="text-sm text-neutral-400 mb-3">
                    Разбор реальных ситуаций и разбор ошибок для обучения
                    сотрудников.
                  </p>
                  <div className="space-y-3">
                    <div className="p-3 bg-neutral-900/30 rounded-lg border">
                      Case #1: Ошибка обработки документа
                    </div>
                    <div className="p-3 bg-neutral-900/30 rounded-lg border">
                      Case #2: Неправильная маршрутизация уведомлений
                    </div>
                  </div>
                </section>
              )}

              {activeTab === "materials" && (
                <section>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Учебные пособия
                  </h3>
                  <p className="text-sm text-neutral-400 mb-3">
                    Методички, презентации и видеоуроки.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3 bg-neutral-900/30 rounded-lg border">
                      Пособие: Введение в систему
                    </div>
                    <div className="p-3 bg-neutral-900/30 rounded-lg border">
                      Пособие: Работа с ролями
                    </div>
                    <div className="p-3 bg-neutral-900/30 rounded-lg border">
                      Видео: Обзор функционала
                    </div>
                  </div>
                </section>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default TrainingDashboard;
