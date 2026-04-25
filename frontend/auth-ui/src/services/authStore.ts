import { create } from "zustand";
import { persist } from "zustand/middleware";
import axios from "axios";

interface User {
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

interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

interface UserCreateData {
  email: string;
  username: string;
  password: string;
  full_name?: string;
  phone_personal?: string;
  phone_work?: string;
  position?: string;
  accessible_departments?: string[];
  role: string;
  is_active?: boolean;
}

interface UserUpdateData {
  email?: string;
  username?: string;
  password?: string;
  full_name?: string;
  phone_personal?: string;
  phone_work?: string;
  position?: string;
  accessible_departments?: string[];
  role?: string;
  is_active?: boolean;
}

interface Tokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

interface AuthState {
  user: User | null;
  tokens: Tokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    username: string,
    password: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  clearError: () => void;

  // User management
  fetchUsers: (
    page?: number,
    pageSize?: number,
    search?: string,
  ) => Promise<UserListResponse>;
  fetchUser: (userId: string) => Promise<User>;
  createUser: (userData: UserCreateData) => Promise<User>;
  updateUser: (userId: string, userData: UserUpdateData) => Promise<User>;
  deleteUser: (userId: string) => Promise<void>;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post("/api/auth/login", {
            email,
            password,
          });

          const { user, tokens } = response.data;

          // Set authorization header for future requests
          api.defaults.headers.common["Authorization"] =
            `Bearer ${tokens.access_token}`;

          set({
            user,
            tokens,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.detail || "Ошибка входа",
          });
          throw error;
        }
      },

      register: async (email: string, username: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post("/api/auth/register", {
            email,
            username,
            password,
            confirm_password: password,
          });

          const { user, tokens } = response.data;

          // Set authorization header for future requests
          api.defaults.headers.common["Authorization"] =
            `Bearer ${tokens.access_token}`;

          set({
            user,
            tokens,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          set({
            isLoading: false,
            error: error.response?.data?.detail || "Ошибка регистрации",
          });
          throw error;
        }
      },

      logout: async () => {
        const { tokens } = get();

        try {
          if (tokens?.refresh_token) {
            await api.post("/api/auth/logout", {
              refresh_token: tokens.refresh_token,
            });
          }
        } catch (error) {
          console.error("Logout error:", error);
        } finally {
          // Clear state regardless of API response
          delete api.defaults.headers.common["Authorization"];
          set({
            user: null,
            tokens: null,
            isAuthenticated: false,
            error: null,
          });
        }
      },

      refreshToken: async () => {
        const { tokens } = get();

        if (!tokens?.refresh_token) {
          throw new Error("No refresh token available");
        }

        try {
          const response = await api.post("/api/auth/refresh", {
            refresh_token: tokens.refresh_token,
          });

          const newTokens = response.data;

          // Update authorization header
          api.defaults.headers.common["Authorization"] =
            `Bearer ${newTokens.access_token}`;

          set({
            tokens: newTokens,
            error: null,
          });
        } catch (error: any) {
          // If refresh fails, log out user
          delete api.defaults.headers.common["Authorization"];
          set({
            user: null,
            tokens: null,
            isAuthenticated: false,
            error: "Сессия истекла. Пожалуйста, войдите снова.",
          });
          throw error;
        }
      },

      clearError: () => set({ error: null }),

      // User management methods
      fetchUsers: async (page = 1, pageSize = 20, search?: string) => {
        const { tokens } = get();
        if (!tokens?.access_token) {
          throw new Error("Не авторизован");
        }

        const params = new URLSearchParams({
          page: page.toString(),
          page_size: pageSize.toString(),
          ...(search && { search }),
        });

        const response = await api.get(`/api/auth/admin/users?${params}`, {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        });

        return response.data;
      },

      fetchUser: async (userId: string) => {
        const { tokens } = get();
        if (!tokens?.access_token) {
          throw new Error("Не авторизован");
        }

        const response = await api.get(`/api/auth/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        });

        return response.data;
      },

      createUser: async (userData: UserCreateData) => {
        const { tokens } = get();
        if (!tokens?.access_token) {
          throw new Error("Не авторизован");
        }

        const response = await api.post("/api/auth/admin/users", userData, {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        });

        return response.data;
      },

      updateUser: async (userId: string, userData: UserUpdateData) => {
        const { tokens } = get();
        if (!tokens?.access_token) {
          throw new Error("Не авторизован");
        }

        const response = await api.put(
          `/api/auth/admin/users/${userId}`,
          userData,
          {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
          },
        );

        return response.data;
      },

      deleteUser: async (userId: string) => {
        const { tokens } = get();
        if (!tokens?.access_token) {
          throw new Error("Не авторизован");
        }

        await api.delete(`/api/auth/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

// Add request interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const store = useAuthStore.getState();
        await store.refreshToken();

        // Retry original request with new token
        const newTokens = useAuthStore.getState().tokens;
        if (newTokens?.access_token) {
          originalRequest.headers["Authorization"] =
            `Bearer ${newTokens.access_token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
