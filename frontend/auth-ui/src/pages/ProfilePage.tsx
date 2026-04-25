import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Home,
  LogOut,
  Camera,
  Save,
  AlertCircle,
  CheckCircle,
  X,
  Calendar,
  Phone,
  Mail,
  Briefcase,
  Building,
  Lock,
  Eye,
  EyeOff,
  Edit3,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { WaterFlowBackground } from "../components/WaterFlowBackground";
import { LeftSidebar } from "../components/LeftSidebar";

export function ProfilePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const tokens = useAuthStore((state) => state.tokens);

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [form, setForm] = useState({
    full_name: "",
    date_of_birth: "",
    bio: "",
    avatar_data: "",
    phone_personal: "",
    phone_work: "",
    position: "",
    department: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      if (!tokens?.access_token) return;
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiBase}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      if (!res.ok) throw new Error("Ошибка загрузки профиля");
      const data = await res.json();
      setProfile(data);
      setForm({
        full_name: data.full_name || "",
        date_of_birth: data.date_of_birth
          ? new Date(data.date_of_birth).toISOString().slice(0, 10)
          : "",
        bio: data.bio || "",
        avatar_data: "",
        phone_personal: data.phone_personal || "",
        phone_work: data.phone_work || "",
        position: data.position || "",
        department: data.department || "",
      });
      if (data.has_avatar) {
        setAvatarPreview("current");
      }
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tokens]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatarPreview(ev.target?.result as string);
      setForm((p) => ({
        ...p,
        avatar_data: (ev.target?.result as string).split(",")[1],
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      if (!tokens?.access_token) return;
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:8000";
      const body: any = {};
      Object.entries(form).forEach(([k, v]) => {
        if (v) body[k] = v;
      });
      const res = await fetch(`${apiBase}/api/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokens.access_token}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.detail || "Ошибка сохранения");
      }
      setSuccess("Профиль обновлён");
      setEditing(false);
      loadProfile();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setError("Пароли не совпадают");
      return;
    }
    try {
      if (!tokens?.access_token) return;
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiBase}/api/auth/profile/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokens.access_token}`,
        },
        body: JSON.stringify(passwordForm),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.detail || "Ошибка");
      }
      setSuccess("Пароль изменён");
      setShowChangePassword(false);
      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (err: any) {
      setError(err.message);
    }
  };

  const getInitials = () => {
    if (profile?.full_name)
      return profile.full_name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    return profile?.username?.slice(0, 2).toUpperCase() || "??";
  };

  if (loading)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-neutral-400">
        Загрузка профиля...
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
            <h1 className="text-xl font-bold text-white flex items-center gap-3">
              <User className="w-6 h-6" style={{ color: "#B91C1C" }} />
              Профиль
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-white font-medium">
              {user?.username}
            </span>
            <button
              onClick={handleLogout}
              className="btn-secondary flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main */}
        <main className="p-6 relative z-10 max-w-4xl mx-auto space-y-6">
          {/* Alerts */}
          {error && (
            <div className="p-4 rounded-lg border border-red-900/40 bg-red-950/30 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <span className="text-red-200 text-sm flex-1">{error}</span>
              <button onClick={() => setError(null)}>
                <X className="w-4 h-4 text-red-400" />
              </button>
            </div>
          )}
          {success && (
            <div className="p-4 rounded-lg border border-green-900/40 bg-green-950/30 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <span className="text-green-200 text-sm flex-1">{success}</span>
              <button onClick={() => setSuccess(null)}>
                <X className="w-4 h-4 text-green-400" />
              </button>
            </div>
          )}

          {/* Profile Card */}
          <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-2xl overflow-hidden">
            {/* Banner */}
            <div
              className="h-32 relative"
              style={{
                background:
                  "linear-gradient(135deg, #7F1D1D 0%, #B91C1C 50%, #DC2626 100%)",
              }}
            />

            <div className="px-6 pb-6 -mt-16 relative z-10">
              {/* Avatar */}
              <div className="flex items-end gap-4 mb-6">
                <div className="relative">
                  <div className="w-28 h-28 rounded-2xl border-4 border-neutral-950 flex items-center justify-center overflow-hidden bg-neutral-900">
                    {avatarPreview && avatarPreview !== "current" ? (
                      <img
                        src={avatarPreview}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : profile?.has_avatar ? (
                      <div className="text-3xl font-bold text-white">
                        {getInitials()}
                      </div>
                    ) : (
                      <ImageIcon className="w-10 h-10 text-neutral-600" />
                    )}
                  </div>
                  {editing && (
                    <label className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-red-600 flex items-center justify-center cursor-pointer hover:bg-red-700 transition-colors border-2 border-neutral-950">
                      <Camera className="w-4 h-4 text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                <div className="flex-1 pb-2">
                  <h2 className="text-2xl font-bold text-white">
                    {profile?.full_name || profile?.username}
                  </h2>
                  <p className="text-neutral-400 text-sm">
                    {profile?.position || profile?.role}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditing(!editing);
                    if (editing) handleSave();
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${editing ? "text-white" : "bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800"}`}
                  style={editing ? { background: "#B91C1C" } : undefined}
                >
                  {editing ? (
                    <>
                      <Save className="w-4 h-4" />
                      Сохранить
                    </>
                  ) : (
                    <>
                      <Edit3 className="w-4 h-4" />
                      Редактировать
                    </>
                  )}
                </button>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { icon: Mail, label: "Email", key: "email", editable: false },
                  {
                    icon: User,
                    label: "Имя пользователя",
                    key: "username",
                    editable: false,
                  },
                  {
                    icon: User,
                    label: "ФИО",
                    key: "full_name",
                    editable: true,
                  },
                  {
                    icon: Calendar,
                    label: "Дата рождения",
                    key: "date_of_birth",
                    editable: true,
                    type: "date",
                  },
                  {
                    icon: Phone,
                    label: "Телефон личный",
                    key: "phone_personal",
                    editable: true,
                  },
                  {
                    icon: Phone,
                    label: "Телефон рабочий",
                    key: "phone_work",
                    editable: true,
                  },
                  {
                    icon: Briefcase,
                    label: "Должность",
                    key: "position",
                    editable: true,
                  },
                  {
                    icon: Building,
                    label: "Отдел",
                    key: "department",
                    editable: true,
                  },
                ].map(({ icon: Icon, label, key, editable, type }) => (
                  <div
                    key={key}
                    className="p-3 rounded-lg bg-neutral-900/30 border border-neutral-800/30"
                  >
                    <div className="flex items-center gap-2 text-xs text-neutral-500 mb-1">
                      <Icon className="w-3 h-3" />
                      {label}
                    </div>
                    {editing && editable ? (
                      type === "date" ? (
                        <input
                          type="date"
                          value={form[key as keyof typeof form]}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, [key]: e.target.value }))
                          }
                          className="w-full bg-transparent text-white text-sm focus:outline-none"
                        />
                      ) : (
                        <input
                          type="text"
                          value={form[key as keyof typeof form]}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, [key]: e.target.value }))
                          }
                          className="w-full bg-transparent text-white text-sm focus:outline-none"
                          placeholder={`Введите ${label.toLowerCase()}`}
                        />
                      )
                    ) : (
                      <div className="text-sm text-white">
                        {profile?.[key] || (
                          <span className="text-neutral-600">Не указано</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Bio */}
              <div className="mt-4 p-3 rounded-lg bg-neutral-900/30 border border-neutral-800/30">
                <div className="flex items-center gap-2 text-xs text-neutral-500 mb-1">
                  <Edit3 className="w-3 h-3" />О себе
                </div>
                {editing ? (
                  <textarea
                    value={form.bio}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bio: e.target.value }))
                    }
                    rows={3}
                    className="w-full bg-transparent text-white text-sm focus:outline-none resize-none"
                    placeholder="Расскажите о себе..."
                  />
                ) : (
                  <div className="text-sm text-neutral-300 whitespace-pre-wrap">
                    {profile?.bio || (
                      <span className="text-neutral-600">Не указано</span>
                    )}
                  </div>
                )}
              </div>

              {/* Meta */}
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-neutral-500">
                <span>
                  Создан:{" "}
                  {new Date(profile?.created_at).toLocaleDateString("ru-RU")}
                </span>
                {profile?.last_login && (
                  <span>
                    Последний вход:{" "}
                    {new Date(profile.last_login).toLocaleString("ru-RU")}
                  </span>
                )}
                <span
                  className={`px-2 py-0.5 rounded ${profile?.is_active ? "bg-green-950/50 text-green-400" : "bg-neutral-800 text-neutral-500"}`}
                >
                  {profile?.is_active ? "Активен" : "Неактивен"}
                </span>
                <span className="px-2 py-0.5 rounded bg-red-950/50 text-red-300 border border-red-900/30">
                  {profile?.role}
                </span>
              </div>
            </div>
          </div>

          {/* Change Password */}
          <div className="bg-neutral-950/60 backdrop-blur-xl border border-neutral-800/50 rounded-2xl p-6">
            <button
              onClick={() => setShowChangePassword(!showChangePassword)}
              className="flex items-center gap-3 w-full text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-neutral-900 flex items-center justify-center">
                <Lock className="w-5 h-5 text-neutral-400" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-white">
                  Сменить пароль
                </div>
                <div className="text-xs text-neutral-500">
                  Обновите пароль для безопасности
                </div>
              </div>
              {showChangePassword ? (
                <X className="w-5 h-5 text-neutral-500" />
              ) : (
                <Eye className="w-5 h-5 text-neutral-500" />
              )}
            </button>

            {showChangePassword && (
              <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Текущий пароль"
                      value={passwordForm.current_password}
                      onChange={(e) =>
                        setPasswordForm((p) => ({
                          ...p,
                          current_password: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2.5 pr-10 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-red-900/50"
                      required
                    />
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Новый пароль"
                      value={passwordForm.new_password}
                      onChange={(e) =>
                        setPasswordForm((p) => ({
                          ...p,
                          new_password: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2.5 pr-10 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-red-900/50"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <input
                  type="password"
                  placeholder="Подтвердите новый пароль"
                  value={passwordForm.confirm_password}
                  onChange={(e) =>
                    setPasswordForm((p) => ({
                      ...p,
                      confirm_password: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2.5 bg-neutral-900/50 border border-neutral-800 rounded-lg text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-red-900/50"
                  required
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-lg text-white text-sm font-medium"
                    style={{ background: "#B91C1C" }}
                  >
                    Изменить пароль
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
