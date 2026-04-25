import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Shield,
  Home,
  Plus,
  Edit,
  Trash2,
  Search,
  X,
  User,
  LogOut,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Palette,
  Users,
  Tag,
  FileText,
  Link,
  GripVertical,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { WaterFlowBackground } from "../components/WaterFlowBackground";
import { LeftSidebar } from "../components/LeftSidebar";

interface RoleData {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  dashboard_url?: string;
  icon?: string;
  color?: string;
  permissions?: string[];
  is_system: boolean;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

type ModalMode = "create" | "edit" | null;

const AVAILABLE_ICONS = [
  "shield",
  "code",
  "users",
  "warehouse",
  "truck",
  "settings",
  "clipboard",
  "pen-tool",
  "crown",
  "phone",
  "scale",
  "shield-check",
  "calculator",
  "radio",
  "monitor",
  "trending-up",
  "server",
  "tool",
  "wrench",
  "bell",
  "database",
  "globe",
  "layers",
  "file-text",
  "activity",
  "bar-chart-3",
];

const AVAILABLE_COLORS = [
  "#DC2626",
  "#B91C1C",
  "#7F1D1D",
  "#EA580C",
  "#D97706",
  "#CA8A04",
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
  "#6B7280",
  "#475569",
];

const ALL_PERMISSIONS = [
  "read",
  "write",
  "delete",
  "admin",
  "export",
  "import",
  "approve",
  "review",
  "manage_users",
  "manage_roles",
];

export function RolesPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [roles, setRoles] = useState<RoleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Modal
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedRole, setSelectedRole] = useState<RoleData | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    display_name: "",
    description: "",
    dashboard_url: "",
    icon: "shield",
    color: "#6B7280",
    permissions: [] as string[],
    is_active: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Delete confirmation
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Search
  const [search, setSearch] = useState("");

  // Expanded role details
  const [expandedRole, setExpandedRole] = useState<string | null>(null);

  // Sidebar
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const loadRoles = useCallback(async () => {
    try {
      setLoading(true);
      if (!tokens?.access_token) throw new Error("Не авторизован");

      const response = await fetch("/api/auth/admin/roles/list", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });

      if (!response.ok) throw new Error("Ошибка загрузки ролей");
      const data = await response.json();
      setRoles(data.roles);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Ошибка загрузки ролей");
    } finally {
      setLoading(false);
    }
  }, [tokens]);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedRole(null);
    setFormData({
      name: "",
      display_name: "",
      description: "",
      dashboard_url: "",
      icon: "shield",
      color: "#6B7280",
      permissions: [],
      is_active: true,
    });
    setFormErrors({});
    setSuccess(null);
    setError(null);
  };

  const openEditModal = (role: RoleData) => {
    setModalMode("edit");
    setSelectedRole(role);
    setFormData({
      name: role.name,
      display_name: role.display_name,
      description: role.description || "",
      dashboard_url: role.dashboard_url || "",
      icon: role.icon || "shield",
      color: role.color || "#6B7280",
      permissions: role.permissions || [],
      is_active: role.is_active,
    });
    setFormErrors({});
    setSuccess(null);
    setError(null);
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedRole(null);
    setFormErrors({});
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.name.trim()) errors.name = "Название обязательно";
    else if (!/^[a-zA-Zа-яА-Я0-9_\-\s]+$/.test(formData.name))
      errors.name = "Только буквы, цифры, пробелы и _-";
    if (!formData.display_name.trim())
      errors.display_name = "Отображаемое имя обязательно";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      if (!tokens?.access_token) throw new Error("Не авторизован");

      const data: any = {
        display_name: formData.display_name,
        description: formData.description || null,
        dashboard_url: formData.dashboard_url || null,
        icon: formData.icon,
        color: formData.color,
        permissions: formData.permissions,
        is_active: formData.is_active,
      };

      let url: string, method: string;
      if (modalMode === "create") {
        url = "/api/auth/admin/roles";
        method = "POST";
        data.name = formData.name;
      } else if (selectedRole) {
        url = `/api/auth/admin/roles/${selectedRole.id}`;
        method = "PUT";
      } else {
        throw new Error("Неизвестный режим");
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokens.access_token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Ошибка сохранения");
      }

      setSuccess(modalMode === "create" ? "Роль создана" : "Роль обновлена");
      closeModal();
      loadRoles();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (roleId: string) => {
    try {
      if (!tokens?.access_token) throw new Error("Не авторизован");

      const response = await fetch(`/api/auth/admin/roles/${roleId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Ошибка удаления");
      }

      setSuccess("Роль удалена");
      setDeleteConfirm(null);
      loadRoles();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const togglePermission = (perm: string) => {
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter((p) => p !== perm)
        : [...prev.permissions, perm],
    }));
  };

  const filteredRoles = roles.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.display_name.toLowerCase().includes(search.toLowerCase()) ||
      (r.description || "").toLowerCase().includes(search.toLowerCase()),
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
            <h1 className="text-xl font-bold text-white">Управление ролями</h1>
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

        {/* Main Content */}
        <main className="p-6 relative z-10">
          {/* Alerts */}
          {error && (
            <div className="mb-4 p-4 rounded-lg border border-red-900/40 bg-red-950/30 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <span className="text-red-200 text-sm">{error}</span>
              <button onClick={() => setError(null)}>
                <X className="w-4 h-4 text-red-400 hover:text-red-200" />
              </button>
            </div>
          )}
          {success && (
            <div className="mb-4 p-4 rounded-lg border border-green-900/40 bg-green-950/30 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <span className="text-green-200 text-sm">{success}</span>
              <button onClick={() => setSuccess(null)}>
                <X className="w-4 h-4 text-green-400 hover:text-green-200" />
              </button>
            </div>
          )}

          {/* Toolbar */}
          <div className="mb-6 flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Поиск по названию, описанию..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-red-900/50"
              />
            </div>
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white font-medium transition-all hover:opacity-90"
              style={{ background: "#B91C1C" }}
            >
              <Plus className="w-4 h-4" />
              <span>Создать роль</span>
            </button>
          </div>

          {/* Roles Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20 text-neutral-400">
              Загрузка...
            </div>
          ) : filteredRoles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
              <Shield className="w-12 h-12 mb-4 opacity-50" />
              <p>Роли не найдены</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredRoles.map((role) => (
                <div
                  key={role.id}
                  className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl overflow-hidden hover:border-neutral-700/50 transition-all"
                >
                  {/* Role Header */}
                  <div
                    className="p-4 border-b border-neutral-800/30"
                    style={{
                      borderTop: `3px solid ${role.color || "#6B7280"}`,
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ background: `${role.color || "#6B7280"}33` }}
                        >
                          <Shield
                            className="w-5 h-5"
                            style={{ color: role.color || "#6B7280" }}
                          />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-white">
                            {role.display_name}
                          </h3>
                          <p className="text-xs text-neutral-500">
                            @{role.name}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {role.is_system && (
                          <span className="px-1.5 py-0.5 text-[10px] font-medium bg-neutral-800 text-neutral-400 rounded">
                            Системная
                          </span>
                        )}
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${role.is_active ? "bg-green-950/50 text-green-400" : "bg-neutral-800 text-neutral-500"}`}
                        >
                          {role.is_active ? "Активна" : "Неактивна"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Role Body */}
                  <div className="p-4">
                    {role.description && (
                      <p className="text-xs text-neutral-400 mb-3 line-clamp-2">
                        {role.description}
                      </p>
                    )}

                    {/* Permissions */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {(role.permissions || []).slice(0, 4).map((p) => (
                        <span
                          key={p}
                          className="px-2 py-0.5 text-[10px] bg-neutral-900 text-neutral-300 rounded-full border border-neutral-800"
                        >
                          {p}
                        </span>
                      ))}
                      {(role.permissions || []).length > 4 && (
                        <span className="px-2 py-0.5 text-[10px] text-neutral-500">
                          +{(role.permissions || []).length - 4}
                        </span>
                      )}
                    </div>

                    {/* Expand/Collapse */}
                    <button
                      onClick={() =>
                        setExpandedRole(
                          expandedRole === role.id ? null : role.id,
                        )
                      }
                      className="text-xs text-neutral-500 hover:text-neutral-300 flex items-center gap-1"
                    >
                      {expandedRole === role.id ? (
                        <EyeOff className="w-3 h-3" />
                      ) : (
                        <Eye className="w-3 h-3" />
                      )}
                      {expandedRole === role.id ? "Свернуть" : "Подробнее"}
                    </button>

                    {expandedRole === role.id && (
                      <div className="mt-3 pt-3 border-t border-neutral-800/30 space-y-2 text-xs text-neutral-400">
                        {role.dashboard_url && (
                          <div className="flex items-center gap-2">
                            <Link className="w-3 h-3" />
                            {role.dashboard_url}
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Tag className="w-3 h-3" />
                          {role.permissions?.length || 0} разрешений
                        </div>
                        <div className="text-neutral-600">
                          Создана:{" "}
                          {new Date(role.created_at).toLocaleDateString(
                            "ru-RU",
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Role Actions */}
                  <div className="px-4 py-3 border-t border-neutral-800/30 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {!role.is_system && (
                        <>
                          <button
                            onClick={() => openEditModal(role)}
                            className="p-1.5 rounded-lg hover:bg-blue-950/30 text-neutral-400 hover:text-blue-400 transition-colors"
                            title="Редактировать"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(role.id)}
                            className="p-1.5 rounded-lg hover:bg-red-950/30 text-neutral-400 hover:text-red-400 transition-colors"
                            title="Удалить"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ background: role.color || "#6B7280" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* Create/Edit Modal */}
        {modalMode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={closeModal}
            />
            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl">
              <div className="sticky top-0 bg-neutral-950/95 backdrop-blur-xl border-b border-neutral-800/50 px-6 py-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">
                  {modalMode === "create"
                    ? "Создать роль"
                    : "Редактировать роль"}
                </h2>
                <button
                  onClick={closeModal}
                  className="p-1.5 rounded-lg hover:bg-neutral-800/50 text-neutral-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Name */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                      Название (системное) *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, name: e.target.value }))
                      }
                      disabled={modalMode === "edit"}
                      className={`w-full px-3 py-2.5 bg-neutral-900/50 border rounded-lg text-white focus:outline-none ${modalMode === "edit" ? "opacity-50 cursor-not-allowed" : ""} ${formErrors.name ? "border-red-500" : "border-neutral-800 focus:border-red-900/50"}`}
                      placeholder="Manager"
                    />
                    {formErrors.name && (
                      <p className="mt-1 text-xs text-red-400">
                        {formErrors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                      Отображаемое имя *
                    </label>
                    <input
                      type="text"
                      value={formData.display_name}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          display_name: e.target.value,
                        }))
                      }
                      className={`w-full px-3 py-2.5 bg-neutral-900/50 border rounded-lg text-white focus:outline-none ${formErrors.display_name ? "border-red-500" : "border-neutral-800 focus:border-red-900/50"}`}
                      placeholder="Менеджер"
                    />
                    {formErrors.display_name && (
                      <p className="mt-1 text-xs text-red-400">
                        {formErrors.display_name}
                      </p>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    Описание
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-red-900/50 resize-none"
                    rows={2}
                    placeholder="Описание роли..."
                  />
                </div>

                {/* Dashboard URL */}
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    URL дашборда
                  </label>
                  <input
                    type="text"
                    value={formData.dashboard_url}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        dashboard_url: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-red-900/50"
                    placeholder="/dashboard/my-role"
                  />
                </div>

                {/* Icon & Color */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                      <GripVertical className="w-3 h-3 inline mr-1" /> Иконка
                    </label>
                    <div className="grid grid-cols-6 gap-1 max-h-32 overflow-y-auto p-2 bg-neutral-900/30 border border-neutral-800 rounded-lg">
                      {AVAILABLE_ICONS.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, icon }))}
                          className={`p-1.5 rounded flex items-center justify-center transition-colors ${formData.icon === icon ? "bg-red-950/50 border border-red-900/50" : "hover:bg-neutral-800/50"}`}
                          title={icon}
                        >
                          <Shield
                            className="w-4 h-4"
                            style={{
                              color:
                                formData.icon === icon ? "#FCA5A5" : "#737373",
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                      <Palette className="w-3 h-3 inline mr-1" /> Цвет
                    </label>
                    <div className="grid grid-cols-6 gap-1 p-2 bg-neutral-900/30 border border-neutral-800 rounded-lg">
                      {AVAILABLE_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, color }))}
                          className={`w-8 h-8 rounded-lg transition-all ${formData.color === color ? "ring-2 ring-white scale-110" : "hover:scale-105"}`}
                          style={{ background: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Permissions */}
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">
                    <Lock className="w-3 h-3 inline mr-1" /> Разрешения
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2 bg-neutral-900/30 border border-neutral-800 rounded-lg">
                    {ALL_PERMISSIONS.map((perm) => {
                      const isSelected = formData.permissions.includes(perm);
                      return (
                        <label
                          key={perm}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${isSelected ? "bg-red-950/40 border border-red-900/40 text-red-200" : "hover:bg-neutral-800/50 text-neutral-400"}`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => togglePermission(perm)}
                            className="w-3.5 h-3.5 rounded border-neutral-700 bg-neutral-900 text-red-600"
                          />
                          {perm}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Active */}
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          is_active: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded border-neutral-700 bg-neutral-900 text-red-600"
                    />
                    <span className="text-sm text-neutral-300">
                      Активная роль
                    </span>
                  </label>
                </div>

                {/* Submit */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800/50">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800/50"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-lg text-white font-medium transition-all hover:opacity-90"
                    style={{ background: "#B91C1C" }}
                  >
                    {modalMode === "create" ? "Создать" : "Сохранить"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation */}
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setDeleteConfirm(null)}
            />
            <div className="relative w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-950/50 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                </div>
                <h3 className="text-lg font-bold text-white">Удалить роль?</h3>
              </div>
              <p className="text-neutral-400 text-sm mb-6">
                Все пользователи с этой ролью должны быть переназначены.
                Убедитесь, что никто не использует эту роль.
              </p>
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800/50"
                >
                  Отмена
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="px-4 py-2 rounded-lg text-white font-medium bg-red-600 hover:bg-red-700"
                >
                  Удалить
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
