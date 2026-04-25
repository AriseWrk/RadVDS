import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Plus,
  Edit,
  Trash2,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  User,
  Phone,
  Mail,
  Briefcase,
  Shield,
  LogOut,
  AlertCircle,
  CheckCircle,
  Home,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { WaterFlowBackground } from "../components/WaterFlowBackground";
import { LeftSidebar } from "../components/LeftSidebar";
import { getAllRoles, ROLE_MAP } from "../utils/roles";

interface UserData {
  id: string;
  email: string;
  username: string;
  full_name?: string;
  phone_personal?: string;
  phone_work?: string;
  position?: string;
  accessible_departments?: string[];
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at?: string;
}

type ModalMode = "create" | "edit" | null;

const DEPARTMENTS = [
  "Отдел кадров",
  "Склад",
  "Транспорт",
  "ПТС",
  "Проектировщик",
  "Президент компании",
  "Секретарь",
  "Юридический отдел",
  "Отдел охраны труда",
  "Бухгалтерия",
  "Отдел руководителей физ.охраной",
  "Диспетчера",
  "ЕДС",
  "Отдел маркетинга",
  "Системное администрирование",
  "Сервисная служба",
  "Руководитель сервисной службы",
  "Технический директор",
];

export function UsersPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const fetchUsers = useAuthStore((state) => state.fetchUsers);
  const createUser = useAuthStore((state) => state.createUser);
  const updateUser = useAuthStore((state) => state.updateUser);
  const deleteUser = useAuthStore((state) => state.deleteUser);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Search
  const [search, setSearch] = useState("");
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(
    null,
  );

  // Modal
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    full_name: "",
    phone_personal: "",
    phone_work: "",
    position: "",
    accessible_departments: [] as string[],
    role: "Склад",
    is_active: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Delete confirmation
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const roleOptions = getAllRoles().map((r) => ({
    role: r,
    displayName: ROLE_MAP[r]?.displayName || r,
  }));

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetchUsers(page, pageSize, search || undefined);
      setUsers(response.users);
      setTotal(response.total);
      setTotalPages(response.total_pages);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Ошибка загрузки пользователей");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, fetchUsers]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    if (searchTimeout) clearTimeout(searchTimeout);
    const timeout = setTimeout(() => {
      setPage(1);
    }, 500);
    setSearchTimeout(timeout);
  };

  const openCreateModal = () => {
    setModalMode("create");
    setSelectedUser(null);
    setFormData({
      email: "",
      username: "",
      password: "",
      full_name: "",
      phone_personal: "",
      phone_work: "",
      position: "",
      accessible_departments: [],
      role: "Склад",
      is_active: true,
    });
    setFormErrors({});
    setSuccess(null);
    setError(null);
  };

  const openEditModal = (userData: UserData) => {
    setModalMode("edit");
    setSelectedUser(userData);
    setFormData({
      email: userData.email,
      username: userData.username,
      password: "",
      full_name: userData.full_name || "",
      phone_personal: userData.phone_personal || "",
      phone_work: userData.phone_work || "",
      position: userData.position || "",
      accessible_departments: userData.accessible_departments || [],
      role: userData.role,
      is_active: userData.is_active,
    });
    setFormErrors({});
    setSuccess(null);
    setError(null);
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedUser(null);
    setFormErrors({});
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (modalMode === "create") {
      if (!formData.email) errors.email = "Email обязателен";
      else if (!/\S+@\S+\.\S+/.test(formData.email))
        errors.email = "Неверный формат email";

      if (!formData.username) errors.username = "Имя пользователя обязательно";
      else if (formData.username.length < 3)
        errors.username = "Минимум 3 символа";
      else if (!/^[a-zA-Z0-9]+$/.test(formData.username))
        errors.username = "Только латинские буквы и цифры";

      if (!formData.password) errors.password = "Пароль обязателен";
      else if (formData.password.length < 8)
        errors.password = "Минимум 8 символов";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const data: any = {
        email: formData.email,
        username: formData.username,
        full_name: formData.full_name || undefined,
        phone_personal: formData.phone_personal || undefined,
        phone_work: formData.phone_work || undefined,
        position: formData.position || undefined,
        accessible_departments: formData.accessible_departments,
        role: formData.role,
        is_active: formData.is_active,
      };

      if (modalMode === "create") {
        data.password = formData.password;
        await createUser(data);
        setSuccess("Пользователь успешно создан");
        setError(null);
      } else if (selectedUser) {
        if (formData.password) {
          data.password = formData.password;
        }
        await updateUser(selectedUser.id, data);
        setSuccess("Данные пользователя обновлены");
        setError(null);
      }

      closeModal();
      loadUsers();
    } catch (err: any) {
      console.error("User save error:", err);
      const errorMsg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Ошибка сохранения";
      setError(errorMsg);
      setSuccess(null);
    }
  };

  const handleDelete = async (userId: string) => {
    try {
      await deleteUser(userId);
      setSuccess("Пользователь удалён");
      setDeleteConfirm(null);
      loadUsers();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Ошибка удаления");
    }
  };

  const toggleDepartment = (dept: string) => {
    setFormData((prev) => ({
      ...prev,
      accessible_departments: prev.accessible_departments.includes(dept)
        ? prev.accessible_departments.filter((d) => d !== dept)
        : [...prev.accessible_departments, dept],
    }));
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRoleDisplayName = (role: string) => {
    const found = roleOptions.find((r) => r.role === role);
    return found?.displayName || role;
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
          <h1 className="text-xl font-bold text-white">
            Управление пользователями
          </h1>
        </div>

        <div className="flex items-center gap-4">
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
          <button
            onClick={handleLogout}
            className="btn-secondary flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main
        className="p-6 relative z-10"
        style={{ marginLeft: sidebarCollapsed ? "70px" : "260px" }}
      >
        {/* Alerts */}
        {error && (
          <div className="mb-4 p-4 rounded-lg border border-red-900/40 bg-red-950/30 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span className="text-red-200 text-sm">{error}</span>
            <button onClick={() => setError(null)} className="ml-auto">
              <X className="w-4 h-4 text-red-400 hover:text-red-200" />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 rounded-lg border border-green-900/40 bg-green-950/30 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
            <span className="text-green-200 text-sm">{success}</span>
            <button onClick={() => setSuccess(null)} className="ml-auto">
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
              placeholder="Поиск по ФИО, email, имени пользователя, должности..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-red-900/50"
            />
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white font-medium transition-all hover:opacity-90"
            style={{ background: "#B91C1C" }}
          >
            <Plus className="w-4 h-4" />
            <span>Добавить пользователя</span>
          </button>
        </div>

        {/* Users Table */}
        <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-neutral-400">Загрузка...</div>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
              <Users className="w-12 h-12 mb-4 opacity-50" />
              <p>Пользователи не найдены</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-neutral-800/50">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                        Пользователь
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                        Контакты
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                        Должность
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                        Роль
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                        Доступ
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                        Дата создания
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                        Действия
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/30">
                    {users.map((u) => (
                      <tr
                        key={u.id}
                        className="hover:bg-neutral-900/30 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                              style={{
                                background: u.is_active
                                  ? "linear-gradient(135deg, #7F1D1D 0%, #B91C1C 100%)"
                                  : "#525252",
                              }}
                            >
                              <User className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-white">
                                {u.full_name || u.username}
                              </div>
                              <div className="text-xs text-neutral-500">
                                @{u.username}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="space-y-1 text-xs">
                            {u.email && (
                              <div className="flex items-center gap-2 text-neutral-300">
                                <Mail className="w-3 h-3 text-neutral-500" />
                                <span>{u.email}</span>
                              </div>
                            )}
                            {u.phone_personal && (
                              <div className="flex items-center gap-2 text-neutral-300">
                                <Phone className="w-3 h-3 text-neutral-500" />
                                <span>{u.phone_personal}</span>
                              </div>
                            )}
                            {u.phone_work && (
                              <div className="flex items-center gap-2 text-neutral-300">
                                <Phone className="w-3 h-3 text-neutral-500" />
                                <span>{u.phone_work} (раб.)</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {u.position ? (
                            <div className="flex items-center gap-2 text-sm text-neutral-300">
                              <Briefcase className="w-3 h-3" />
                              {u.position}
                            </div>
                          ) : (
                            <span className="text-neutral-600 text-sm">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium"
                            style={{
                              background: "rgba(185, 28, 28, 0.15)",
                              color: "#FCA5A5",
                              border: "1px solid rgba(185, 28, 28, 0.3)",
                            }}
                          >
                            <Shield className="w-3 h-3" />
                            {getRoleDisplayName(u.role)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-xs text-neutral-400 max-w-[200px]">
                            {u.accessible_departments &&
                            u.accessible_departments.length > 0 ? (
                              <div className="space-y-0.5">
                                {u.accessible_departments
                                  .slice(0, 3)
                                  .map((d) => (
                                    <div key={d} className="truncate">
                                      • {d}
                                    </div>
                                  ))}
                                {u.accessible_departments.length > 3 && (
                                  <div className="text-neutral-600">
                                    +{u.accessible_departments.length - 3} ещё
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-neutral-600">
                                Нет доступа
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-neutral-400">
                          {formatDate(u.created_at)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openEditModal(u)}
                              className="p-1.5 rounded-lg hover:bg-blue-950/30 text-neutral-400 hover:text-blue-400 transition-colors"
                              title="Редактировать"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(u.id)}
                              className="p-1.5 rounded-lg hover:bg-red-950/30 text-neutral-400 hover:text-red-400 transition-colors"
                              title="Удалить"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-neutral-800/50">
                  <span className="text-sm text-neutral-400">
                    {total} пользователей, стр. {page} из {totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="p-1.5 rounded-lg hover:bg-neutral-800/50 text-neutral-400 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                            page === pageNum
                              ? "text-white"
                              : "text-neutral-400 hover:bg-neutral-800/50"
                          }`}
                          style={
                            page === pageNum
                              ? { background: "#B91C1C" }
                              : undefined
                          }
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={page === totalPages}
                      className="p-1.5 rounded-lg hover:bg-neutral-800/50 text-neutral-400 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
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
                  ? "Создать пользователя"
                  : "Редактировать пользователя"}
              </h2>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-lg hover:bg-neutral-800/50 text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    className={`w-full px-3 py-2.5 bg-neutral-900/50 border rounded-lg text-white placeholder-neutral-500 focus:outline-none ${
                      formErrors.email
                        ? "border-red-500"
                        : "border-neutral-800 focus:border-red-900/50"
                    }`}
                    placeholder="user@example.com"
                  />
                  {formErrors.email && (
                    <p className="mt-1 text-xs text-red-400">
                      {formErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    Имя пользователя *
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        username: e.target.value,
                      }))
                    }
                    className={`w-full px-3 py-2.5 bg-neutral-900/50 border rounded-lg text-white placeholder-neutral-500 focus:outline-none ${
                      formErrors.username
                        ? "border-red-500"
                        : "border-neutral-800 focus:border-red-900/50"
                    }`}
                    placeholder="username123"
                  />
                  {formErrors.username && (
                    <p className="mt-1 text-xs text-red-400">
                      {formErrors.username}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                  ФИО
                </label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      full_name: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-red-900/50"
                  placeholder="Иванов Иван Иванович"
                />
              </div>

              {/* Password (required for create, optional for edit) */}
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                  Пароль{" "}
                  {modalMode === "create"
                    ? "*"
                    : "(оставьте пустым, если не меняете)"}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                  className={`w-full px-3 py-2.5 bg-neutral-900/50 border rounded-lg text-white placeholder-neutral-500 focus:outline-none ${
                    formErrors.password
                      ? "border-red-500"
                      : "border-neutral-800 focus:border-red-900/50"
                  }`}
                  placeholder="••••••••"
                />
                {formErrors.password && (
                  <p className="mt-1 text-xs text-red-400">
                    {formErrors.password}
                  </p>
                )}
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    Телефон личный
                  </label>
                  <input
                    type="tel"
                    value={formData.phone_personal}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        phone_personal: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-red-900/50"
                    placeholder="+7 (999) 123-45-67"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    Телефон рабочий
                  </label>
                  <input
                    type="tel"
                    value={formData.phone_work}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        phone_work: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-red-900/50"
                    placeholder="+7 (495) 123-45-67"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                  Должность
                </label>
                <input
                  type="text"
                  value={formData.position}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      position: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-red-900/50"
                  placeholder="Менеджер"
                />
              </div>

              {/* Role & Status */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    Роль
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, role: e.target.value }))
                    }
                    className="w-full px-3 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white focus:outline-none focus:border-red-900/50"
                  >
                    {roleOptions.map((r) => (
                      <option key={r.role} value={r.role}>
                        {r.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          is_active: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded border-neutral-700 bg-neutral-900 text-red-600 focus:ring-red-600"
                    />
                    <span className="text-sm text-neutral-300">Активный</span>
                  </label>
                </div>
              </div>

              {/* Department Access */}
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Куда я даю ему доступ
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 bg-neutral-900/30 border border-neutral-800 rounded-lg">
                  {DEPARTMENTS.map((dept) => {
                    const isSelected =
                      formData.accessible_departments.includes(dept);
                    return (
                      <label
                        key={dept}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm ${
                          isSelected
                            ? "bg-red-950/40 border border-red-900/40 text-red-200"
                            : "hover:bg-neutral-800/50 text-neutral-400"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleDepartment(dept)}
                          className="w-3.5 h-3.5 rounded border-neutral-700 bg-neutral-900 text-red-600 focus:ring-red-600"
                        />
                        {dept}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Submit */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800/50">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800/50 transition-colors"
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
              <h3 className="text-lg font-bold text-white">
                Удалить пользователя?
              </h3>
            </div>
            <p className="text-neutral-400 text-sm mb-6">
              Это действие нельзя отменить. Все данные пользователя будут
              удалены, а токены отозваны.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800/50 transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="px-4 py-2 rounded-lg text-white font-medium bg-red-600 hover:bg-red-700 transition-colors"
              >
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
