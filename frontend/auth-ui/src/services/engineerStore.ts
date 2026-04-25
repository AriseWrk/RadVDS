import { create } from "zustand";
import axios from "axios";
import type {
  Engineer,
  EngineerTask,
  EngineerListResponse,
  TaskListResponse,
  EngineerWithTasks,
  CreateTaskDto,
  UpdateTaskDto,
  CreateEngineerDto,
  UpdateEngineerDto,
  EngineerFilters,
  TaskFilters,
} from "../types/engineer";

// API клиент для engineer сервиса
const api = axios.create({
  baseURL: import.meta.env.VITE_ENGINEERS_API_URL || "http://localhost:8001",
  headers: { "Content-Type": "application/json" },
});

// Interceptor для добавления токена
api.interceptors.request.use((config) => {
  const tokens = localStorage.getItem("auth-storage");
  if (tokens) {
    try {
      const parsed = JSON.parse(tokens);
      if (parsed.tokens?.access_token) {
        config.headers.Authorization = `Bearer ${parsed.tokens.access_token}`;
      }
    } catch {
      // Игнорируем ошибки парсинга
    }
  }
  return config;
});

interface EngineerState {
  // Состояние
  engineers: Engineer[];
  selectedEngineer: EngineerWithTasks | null;
  tasks: EngineerTask[];
  isLoading: boolean;
  error: string | null;

  // Пагинация
  engineerPage: number;
  engineerPageSize: number;
  engineerTotal: number;

  taskPage: number;
  taskPageSize: number;
  taskTotal: number;

  // Действия
  fetchEngineers: (filters?: EngineerFilters) => Promise<void>;
  fetchEngineerWithTasks: (
    engineerId: string,
    filters?: TaskFilters,
  ) => Promise<void>;
  fetchTasks: (filters?: TaskFilters) => Promise<void>;

  createEngineer: (data: CreateEngineerDto) => Promise<Engineer>;
  updateEngineer: (id: string, data: UpdateEngineerDto) => Promise<Engineer>;
  deleteEngineer: (id: string) => Promise<void>;

  createTask: (data: CreateTaskDto) => Promise<EngineerTask>;
  updateTask: (id: string, data: UpdateTaskDto) => Promise<EngineerTask>;
  deleteTask: (id: string) => Promise<void>;

  // Экспорт
  exportTasksToExcel: (filters?: TaskFilters) => Promise<Blob>;
  exportEngineerPlanToExcel: (engineerId: string) => Promise<Blob>;

  // Утилиты
  clearError: () => void;
  clearSelectedEngineer: () => void;
}

export const useEngineerStore = create<EngineerState>((set, get) => ({
  // Начальное состояние
  engineers: [],
  selectedEngineer: null,
  tasks: [],
  isLoading: false,
  error: null,

  engineerPage: 1,
  engineerPageSize: 20,
  engineerTotal: 0,

  taskPage: 1,
  taskPageSize: 50,
  taskTotal: 0,

  // Получить список инженеров
  fetchEngineers: async (filters?: EngineerFilters) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams({
        page: String(get().engineerPage),
        page_size: String(get().engineerPageSize),
        ...(filters?.search && { search: filters.search }),
        ...(filters?.department && { department: filters.department }),
        ...(filters?.is_active !== undefined && {
          is_active: String(filters.is_active),
        }),
      });

      const response = await api.get<EngineerListResponse>(
        `/api/engineers?${params}`,
      );
      set({
        engineers: response.data.engineers,
        engineerTotal: response.data.total,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error:
          error.response?.data?.detail || "Ошибка загрузки списка инженеров",
        isLoading: false,
      });
    }
  },

  // Получить инженера с заданиями
  fetchEngineerWithTasks: async (engineerId: string, filters?: TaskFilters) => {
    set({ isLoading: true, error: null });
    try {
      const [engineerResponse, tasksResponse] = await Promise.all([
        api.get<Engineer>(`/api/engineers/${engineerId}`),
        api.get<TaskListResponse>(
          `/api/engineers/${engineerId}/tasks?${new URLSearchParams({
            page: String(get().taskPage),
            page_size: String(get().taskPageSize),
            ...(filters?.status && { status: filters.status }),
            ...(filters?.priority && { priority: filters.priority }),
            ...(filters?.category && { category: filters.category }),
          })}`,
        ),
      ]);

      set({
        selectedEngineer: {
          engineer: engineerResponse.data,
          tasks: tasksResponse.data.tasks,
        },
        taskTotal: tasksResponse.data.total,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error:
          error.response?.data?.detail || "Ошибка загрузки данных инженера",
        isLoading: false,
      });
    }
  },

  // Получить задания
  fetchTasks: async (filters?: TaskFilters) => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams({
        page: String(get().taskPage),
        page_size: String(get().taskPageSize),
        ...(filters?.engineer_id && { engineer_id: filters.engineer_id }),
        ...(filters?.status && { status: filters.status }),
        ...(filters?.priority && { priority: filters.priority }),
        ...(filters?.category && { category: filters.category }),
        ...(filters?.date_from && { date_from: filters.date_from }),
        ...(filters?.date_to && { date_to: filters.date_to }),
        ...(filters?.search && { search: filters.search }),
      });

      const response = await api.get<TaskListResponse>(`/api/tasks?${params}`);
      set({
        tasks: response.data.tasks,
        taskTotal: response.data.total,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.detail || "Ошибка загрузки заданий",
        isLoading: false,
      });
    }
  },

  // CRUD для инженеров
  createEngineer: async (data: CreateEngineerDto) => {
    const response = await api.post<Engineer>("/api/engineers", data);
    set((state) => ({
      engineers: [...state.engineers, response.data],
    }));
    return response.data;
  },

  updateEngineer: async (id: string, data: UpdateEngineerDto) => {
    const response = await api.put<Engineer>(`/api/engineers/${id}`, data);
    set((state) => ({
      engineers: state.engineers.map((e: Engineer) =>
        e.id === id ? response.data : e,
      ),
    }));
    return response.data;
  },

  deleteEngineer: async (id: string) => {
    await api.delete(`/api/engineers/${id}`);
    set((state) => ({
      engineers: state.engineers.filter((e) => e.id !== id),
    }));
  },

  // CRUD для заданий
  createTask: async (data: CreateTaskDto) => {
    const response = await api.post<EngineerTask>("/api/tasks", data);
    set((state) => ({
      tasks: [...state.tasks, response.data],
      selectedEngineer: state.selectedEngineer
        ? {
            ...state.selectedEngineer,
            tasks: [...state.selectedEngineer.tasks, response.data],
          }
        : null,
    }));
    return response.data;
  },

  updateTask: async (id: string, data: UpdateTaskDto) => {
    const response = await api.put<EngineerTask>(`/api/tasks/${id}`, data);
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? response.data : t)),
      selectedEngineer: state.selectedEngineer
        ? {
            ...state.selectedEngineer,
            tasks: state.selectedEngineer.tasks.map((t) =>
              t.id === id ? response.data : t,
            ),
          }
        : null,
    }));
    return response.data;
  },

  deleteTask: async (id: string) => {
    await api.delete(`/api/tasks/${id}`);
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
      selectedEngineer: state.selectedEngineer
        ? {
            ...state.selectedEngineer,
            tasks: state.selectedEngineer.tasks.filter((t) => t.id !== id),
          }
        : null,
    }));
  },

  // Экспорт в Excel
  exportTasksToExcel: async (filters?: TaskFilters) => {
    const params = new URLSearchParams({
      ...(filters?.engineer_id && { engineer_id: filters.engineer_id }),
      ...(filters?.status && { status: filters.status }),
      ...(filters?.priority && { priority: filters.priority }),
      ...(filters?.category && { category: filters.category }),
      ...(filters?.date_from && { date_from: filters.date_from }),
      ...(filters?.date_to && { date_to: filters.date_to }),
    });

    const response = await api.get(`/api/tasks/export/excel?${params}`, {
      responseType: "blob",
    });
    return response.data;
  },

  exportEngineerPlanToExcel: async (engineerId: string) => {
    const response = await api.get(`/api/engineers/${engineerId}/export/plan`, {
      responseType: "blob",
    });
    return response.data;
  },

  // Утилиты
  clearError: () => set({ error: null }),
  clearSelectedEngineer: () => set({ selectedEngineer: null }),
}));
