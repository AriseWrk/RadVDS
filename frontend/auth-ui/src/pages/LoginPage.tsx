import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { User, Lock, Loader2 } from "lucide-react";
import { useAuthStore } from "../services/authStore";
import { ParticleBackground } from "../components/ParticleBackground";
import { getDashboardUrl } from "../utils/roles";

const loginSchema = z.object({
  username: z.string().min(1, "Введите имя пользователя"),
  password: z.string().min(1, "Введите пароль"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      clearError();
      const email = `${data.username}@RADONEZH.DEV`;
      await login(email, data.password);
      const user = useAuthStore.getState().user;
      if (user?.role) {
        navigate(getDashboardUrl(user.role));
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      // handled by store
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden">
      <ParticleBackground />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(127, 29, 29, 0.15) 0%, rgba(0, 0, 0, 0.98) 60%)",
        }}
      />

      <div
        className="relative w-full max-w-md animate-fade-in px-4"
        style={{ zIndex: 10 }}
      >
        {/* Logo */}
        <div className="text-center mb-8 animate-slide-down">
          <div className="relative inline-block">
            <div
              className="absolute inset-0 blur-3xl opacity-25 rounded-full"
              style={{
                background:
                  "linear-gradient(135deg, #7F1D1D 0%, #991B1B 30%, #B91C1C 60%, #7C3AED 100%)",
                animation: "pulse 4s ease-in-out infinite",
              }}
            />

            <div className="relative p-6">
              <img
                src="/logo-header.png"
                alt="RADONEZH.DEV"
                className="w-56 h-auto mx-auto"
                style={{
                  filter:
                    "drop-shadow(0 0 40px rgba(127, 29, 29, 0.5)) drop-shadow(0 4px 20px rgba(0, 0, 0, 0.8))",
                }}
              />
            </div>
          </div>

          <p className="mt-4 text-neutral-500 text-sm tracking-widest uppercase">
            Виртуальная рабочая среда
          </p>

          <div className="mt-4 flex items-center justify-center gap-3">
            <div className="h-px w-20 bg-gradient-to-r from-transparent via-red-900/40 to-red-900/60" />
            <div
              className="w-1.5 h-1.5 rounded-full bg-red-900/50"
              style={{ boxShadow: "0 0 8px rgba(127, 29, 29, 0.6)" }}
            />
            <div className="h-px w-20 bg-gradient-to-l from-transparent via-red-900/40 to-red-900/60" />
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-neutral-950/60 backdrop-blur-2xl border border-neutral-800/50 rounded-2xl p-8 shadow-2xl animate-slide-up">
          {error && (
            <div className="mb-6 p-4 bg-red-950/30 border border-red-900/40 rounded-lg text-red-400 text-sm animate-slide-down">
              <div className="flex items-start gap-2">
                <svg
                  className="w-5 h-5 flex-shrink-0 mt-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{error}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-neutral-400 mb-2"
              >
                Имя пользователя
              </label>
              <div className="flex items-stretch rounded-xl overflow-hidden border border-neutral-800 focus-within:border-red-900/60 focus-within:ring-1 focus-within:ring-red-900/30 transition-all duration-300">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-neutral-600" />
                  </div>
                  <input
                    {...register("username")}
                    type="text"
                    id="username"
                    className="w-full px-10 py-3 bg-neutral-900/50 text-white placeholder-neutral-600 focus:outline-none"
                    placeholder="usertest"
                    autoComplete="username"
                    spellCheck={false}
                  />
                </div>
                <div className="flex items-center px-3 bg-neutral-900/40 border-l border-neutral-800">
                  <span className="text-sm text-neutral-500 font-medium">
                    @
                  </span>
                </div>
                <div className="flex items-center px-4 bg-neutral-900/30">
                  <span
                    className="text-sm font-semibold tracking-wide"
                    style={{ color: "#991B1B" }}
                  >
                    RADONEZH.DEV
                  </span>
                </div>
              </div>
              {errors.username && (
                <p className="mt-2 text-sm text-red-400">
                  {errors.username.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-neutral-400 mb-2"
              >
                Пароль
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-neutral-600" />
                </div>
                <input
                  {...register("password")}
                  type="password"
                  id="password"
                  className="input-field pl-10"
                  placeholder="Введите пароль"
                  autoComplete="current-password"
                />
              </div>
              {errors.password && (
                <p className="mt-2 text-sm text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-white"
              style={{
                background:
                  "linear-gradient(135deg, #7F1D1D 0%, #991B1B 50%, #B91C1C 100%)",
                boxShadow:
                  "0 4px 15px rgba(127, 29, 29, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
              }}
            >
              <span className="flex items-center justify-center gap-2">
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Вход...
                  </>
                ) : (
                  "Войти в систему"
                )}
              </span>
            </button>
          </form>

          {/* Divider */}
          <div className="mt-6 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-800/50" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-neutral-950/60 text-neutral-600">
                Защищенное соединение
              </span>
            </div>
          </div>

          {/* Security Badge */}
          <div className="mt-5 flex items-center justify-center gap-2 text-xs text-neutral-600">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span>SSL шифрование</span>
            <span className="mx-1">•</span>
            <span>256-bit</span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center animate-fade-in">
          <p className="text-xs text-neutral-700">
            © 2026 RADONEZH.DEV — Все права защищены
          </p>
          <p className="text-xs text-neutral-800 mt-1">
            Авторизованный доступ к корпоративной среде
          </p>
        </div>
      </div>
    </div>
  );
}
