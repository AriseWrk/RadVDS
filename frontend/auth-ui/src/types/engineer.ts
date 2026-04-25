// Статус выполнения задания
export type TaskStatus = "completed" | "in_progress" | "pending" | "overdue" | "cancelled";

// Приоритет задания
export type TaskPriority = "high" | "medium" | "low";

// Плановое задание инженера (на основе Excel-структуры)
export interface EngineerTask {
  id: string;
  engineer_id: string;
  
  // Основные поля из Excel
  task_number: string;           // № задания
  task_name: string;             // Наименование задания
  task_description?: string;     // Описание/примечание
  
  // Даты
  planned_start: string;         // Плановая дата начала
  planned_end: string;           // Плановая дата окончания
  actual_start?: string;         // Фактическая дата начала
  actual_end?: string;           // Фактическая дата окончания
  
  // Параметры
  status: TaskStatus;            // Статус выполнения
  priority: TaskPriority;        // Приоритет
  progress: number;              // Прогресс выполнения (%)
  
  // Ответственные
  assigned_by?: string;          // Кем назначено
  responsible_person?: string;   // Ответственный
  
  // Метрики
  estimated_hours: number;       // Плановые часы
  actual_hours?: number;         // Фактические часы
  
  // Категория/тип задания
  category?: string;             // Категория (ТО, ремонт, монтаж и т.д.)
  department?: string;           // Подразделение
  
  created_at: string;
  updated_at: string;
}

// Профиль инженера
export interface Engineer {
  id: string;
  user_id: string;               // Связь с User
  
  // ФИО
  last_name: string;
  first_name: string;
  middle_name?: string;
  
  // Должность и подразделение
  position: string;
  department: string;
  specialization?: string;       // Специализация
  
  // Контакты
  email: string;
  phone_work?: string;
  phone_personal?: string;
  
  // Статус
  is_active: boolean;
  hire_date?: string;
  
  // Статистика (вычисляемые поля)
  total_tasks: number;           // Всего заданий
  completed_tasks: number;       // Выполнено
  in_progress_tasks: number;     // В работе
  overdue_tasks: number;         // Просрочено
  completion_rate: number;       // % выполнения
  
  created_at: string;
  updated_at: string;
}

// DTO для создания/обновления задания
export interface CreateTaskDto {
  engineer_id: string;
  task_number: string;
  task_name: string;
  task_description?: string;
  planned_start: string;
  planned_end: string;
  actual_start?: string;
  actual_end?: string;
  status: TaskStatus;
  priority: TaskPriority;
  progress: number;
  assigned_by?: string;
  responsible_person?: string;
  estimated_hours: number;
  actual_hours?: number;
  category?: string;
  department?: string;
}

export interface UpdateTaskDto extends Partial<CreateTaskDto> {
  id: string;
}

// DTO для создания/обновления инженера
export interface CreateEngineerDto {
  user_id: string;
  last_name: string;
  first_name: string;
  middle_name?: string;
  position: string;
  department: string;
  specialization?: string;
  email: string;
  phone_work?: string;
  phone_personal?: string;
  hire_date?: string;
}

export interface UpdateEngineerDto extends Partial<CreateEngineerDto> {
  id: string;
}

// Ответ API
export interface EngineerListResponse {
  engineers: Engineer[];
  total: number;
  page: number;
  page_size: number;
}

export interface TaskListResponse {
  tasks: EngineerTask[];
  total: number;
  page: number;
  page_size: number;
}

export interface EngineerWithTasks {
  engineer: Engineer;
  tasks: EngineerTask[];
}

// Фильтры для поиска
export interface EngineerFilters {
  search?: string;
  department?: string;
  is_active?: boolean;
  status?: TaskStatus;
}

export interface TaskFilters {
  engineer_id?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  category?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
}
