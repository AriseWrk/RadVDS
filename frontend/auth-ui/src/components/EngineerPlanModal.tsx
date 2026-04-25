import { useState, useEffect } from "react";
import {
  X,
  Download,
  Plus,
  Filter,
  Calendar,
  Edit2,
  Trash2,
  Check,
  XCircle,
} from "lucide-react";
import type {
  Engineer,
  EngineerTask,
  TaskStatus,
  TaskPriority,
  TaskFilters,
} from "../types/engineer";
import { useEngineerStore } from "../services/engineerStore";
import { exportEngineerPlanToExcel } from "../utils/excelExport";

interface EngineerPlanModalProps {
  engineer: Engineer;
  onClose: () => void;
}

export function EngineerPlanModal({
  engineer,
  onClose,
}: EngineerPlanModalProps) {
  const {
    selectedEngineer,
    isLoading,
    error,
    fetchEngineerWithTasks,
    updateTask,
    deleteTask,
    createTask,
    clearError,
  } = useEngineerStore();

  const [filters, setFilters] = useState<TaskFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [editingTask, setEditingTask] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<EngineerTask>>({});
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState<Partial<EngineerTask>>({
    status: "pending",
    priority: "medium",
    progress: 0,
    estimated_hours: 0,
  });

  const fullName = `${engineer.last_name} ${engineer.first_name}${
    engineer.middle_name ? ` ${engineer.middle_name}` : ""
  }`;

  // Загрузка данных
  useEffect(() => {
    fetchEngineerWithTasks(engineer.id, filters);
  }, [engineer.id, filters, fetchEngineerWithTasks]);

  // Экспорт в Excel
  const handleExport = async () => {
    try {
      const tasks = selectedEngineer?.tasks || [];
      exportEngineerPlanToExcel(engineer, tasks);
    } catch (err) {
      console.error("Ошибка экспорта:", err);
    }
  };

  // Сохранение редактирования
  const handleSaveEdit = async (taskId: string) => {
    try {
      await updateTask(taskId, editForm as any);
      setEditingTask(null);
      setEditForm({});
    } catch (err) {
      console.error("Ошибка сохранения:", err);
    }
  };

  // Удаление задания
  const handleDeleteTask = async (taskId: string) => {
    if (confirm("Удалить задание?")) {
      try {
        await deleteTask(taskId);
      } catch (err) {
        console.error("Ошибка удаления:", err);
      }
    }
  };

  // Создание нового задания
  const handleCreateTask = async () => {
    try {
      await createTask({
        engineer_id: engineer.id,
        task_number: newTask.task_number || "",
        task_name: newTask.task_name || "",
        task_description: newTask.task_description,
        planned_start: newTask.planned_start || "",
        planned_end: newTask.planned_end || "",
        status: newTask.status || "pending",
        priority: newTask.priority || "medium",
        progress: newTask.progress || 0,
        estimated_hours: newTask.estimated_hours || 0,
        category: newTask.category,
        department: engineer.department,
      });
      setShowAddTask(false);
      setNewTask({
        status: "pending",
        priority: "medium",
        progress: 0,
        estimated_hours: 0,
      });
    } catch (err) {
      console.error("Ошибка создания задания:", err);
    }
  };

  // Статус badge
  const getStatusBadge = (status: TaskStatus) => {
    const styles: Record<TaskStatus, string> = {
      completed: "bg-green-900/30 text-green-400 border-green-800/50",
      in_progress: "bg-blue-900/30 text-blue-400 border-blue-800/50",
      pending: "bg-yellow-900/30 text-yellow-400 border-yellow-800/50",
      overdue: "bg-red-900/30 text-red-400 border-red-800/50",
      cancelled: "bg-neutral-900/30 text-neutral-400 border-neutral-800/50",
    };
    const labels: Record<TaskStatus, string> = {
      completed: "Выполнено",
      in_progress: "В работе",
      pending: "Ожидает",
      overdue: "Просрочено",
      cancelled: "Отменено",
    };
    return (
      <span className={`px-2 py-1 rounded text-xs border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  // Приоритет badge
  const getPriorityBadge = (priority: TaskPriority) => {
    const styles: Record<TaskPriority, string> = {
      high: "bg-red-900/30 text-red-400 border-red-800/50",
      medium: "bg-yellow-900/30 text-yellow-400 border-yellow-800/50",
      low: "bg-green-900/30 text-green-400 border-green-800/50",
    };
    const labels: Record<TaskPriority, string> = {
      high: "Высокий",
      medium: "Средний",
      low: "Низкий",
    };
    return (
      <span className={`px-2 py-1 rounded text-xs border ${styles[priority]}`}>
        {labels[priority]}
      </span>
    );
  };

  const tasks = selectedEngineer?.tasks || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-7xl max-h-[90vh] bg-neutral-900/95 backdrop-blur-xl border border-neutral-700/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Заголовок */}
        <div className="flex-shrink-0 p-6 border-b border-neutral-800/50">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-white">{fullName}</h2>
              <p className="text-neutral-400 mt-1">
                {engineer.position} • {engineer.department}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-800/50 border border-neutral-700/50 hover:border-red-700/50 transition-all"
              >
                <Download className="w-4 h-4 text-red-500" />
                <span className="text-sm">Экспорт в Excel</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-neutral-800/50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Статистика */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="p-3 rounded-lg bg-neutral-800/30 text-center">
              <div className="text-2xl font-bold text-white">
                {engineer.total_tasks}
              </div>
              <div className="text-xs text-neutral-500">Всего заданий</div>
            </div>
            <div className="p-3 rounded-lg bg-green-900/20 text-center">
              <div className="text-2xl font-bold text-green-500">
                {engineer.completed_tasks}
              </div>
              <div className="text-xs text-neutral-500">Выполнено</div>
            </div>
            <div className="p-3 rounded-lg bg-blue-900/20 text-center">
              <div className="text-2xl font-bold text-blue-500">
                {engineer.in_progress_tasks}
              </div>
              <div className="text-xs text-neutral-500">В работе</div>
            </div>
            <div className="p-3 rounded-lg bg-red-900/20 text-center">
              <div className="text-2xl font-bold text-red-500">
                {engineer.overdue_tasks}
              </div>
              <div className="text-xs text-neutral-500">Просрочено</div>
            </div>
            <div className="p-3 rounded-lg bg-neutral-800/30 text-center">
              <div
                className={`text-2xl font-bold ${
                  engineer.completion_rate >= 80
                    ? "text-green-500"
                    : engineer.completion_rate >= 60
                      ? "text-yellow-500"
                      : engineer.completion_rate >= 40
                        ? "text-orange-500"
                        : "text-red-500"
                }`}
              >
                {engineer.completion_rate}%
              </div>
              <div className="text-xs text-neutral-500">Выполнение</div>
            </div>
          </div>

          {/* Фильтры и добавление */}
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-neutral-800/50 border border-neutral-700/50 hover:border-neutral-600 transition-all text-sm"
            >
              <Filter className="w-4 h-4" />
              <span>Фильтры</span>
            </button>
            <button
              onClick={() => setShowAddTask(!showAddTask)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-900/30 border border-red-800/50 hover:border-red-700/50 transition-all text-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Добавить задание</span>
            </button>
          </div>

          {/* Панель фильтров */}
          {showFilters && (
            <div className="mt-3 p-3 rounded-lg bg-neutral-800/30 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-neutral-400 mb-1">
                  Статус
                </label>
                <select
                  value={filters.status || ""}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      status: (e.target.value as TaskStatus) || undefined,
                    })
                  }
                  className="w-full px-2 py-1.5 rounded bg-black/50 border border-neutral-700/50 text-sm"
                >
                  <option value="">Все</option>
                  <option value="completed">Выполнено</option>
                  <option value="in_progress">В работе</option>
                  <option value="pending">Ожидает</option>
                  <option value="overdue">Просрочено</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1">
                  Приоритет
                </label>
                <select
                  value={filters.priority || ""}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      priority: (e.target.value as TaskPriority) || undefined,
                    })
                  }
                  className="w-full px-2 py-1.5 rounded bg-black/50 border border-neutral-700/50 text-sm"
                >
                  <option value="">Все</option>
                  <option value="high">Высокий</option>
                  <option value="medium">Средний</option>
                  <option value="low">Низкий</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1">
                  Категория
                </label>
                <input
                  type="text"
                  value={filters.category || ""}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      category: e.target.value || undefined,
                    })
                  }
                  placeholder="ТО, ремонт..."
                  className="w-full px-2 py-1.5 rounded bg-black/50 border border-neutral-700/50 text-sm"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => setFilters({})}
                  className="w-full px-3 py-1.5 rounded bg-neutral-800/50 text-sm hover:bg-neutral-700/50 transition-colors"
                >
                  Сбросить
                </button>
              </div>
            </div>
          )}

          {/* Форма добавления задания */}
          {showAddTask && (
            <div className="mt-3 p-4 rounded-lg bg-neutral-800/30 space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="№ задания"
                  value={newTask.task_number || ""}
                  onChange={(e) =>
                    setNewTask({ ...newTask, task_number: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-black/50 border border-neutral-700/50 text-sm"
                />
                <input
                  type="text"
                  placeholder="Наименование"
                  value={newTask.task_name || ""}
                  onChange={(e) =>
                    setNewTask({ ...newTask, task_name: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-black/50 border border-neutral-700/50 text-sm col-span-2"
                />
                <select
                  value={newTask.priority}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      priority: e.target.value as TaskPriority,
                    })
                  }
                  className="px-3 py-2 rounded bg-black/50 border border-neutral-700/50 text-sm"
                >
                  <option value="low">Низкий приоритет</option>
                  <option value="medium">Средний приоритет</option>
                  <option value="high">Высокий приоритет</option>
                </select>
                <input
                  type="date"
                  value={newTask.planned_start || ""}
                  onChange={(e) =>
                    setNewTask({ ...newTask, planned_start: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-black/50 border border-neutral-700/50 text-sm"
                />
                <input
                  type="date"
                  value={newTask.planned_end || ""}
                  onChange={(e) =>
                    setNewTask({ ...newTask, planned_end: e.target.value })
                  }
                  className="px-3 py-2 rounded bg-black/50 border border-neutral-700/50 text-sm"
                />
                <input
                  type="number"
                  placeholder="План. часы"
                  value={newTask.estimated_hours || ""}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      estimated_hours: Number(e.target.value),
                    })
                  }
                  className="px-3 py-2 rounded bg-black/50 border border-neutral-700/50 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCreateTask}
                  className="px-4 py-2 rounded bg-red-700 hover:bg-red-600 transition-colors text-sm font-medium"
                >
                  Создать
                </button>
                <button
                  onClick={() => setShowAddTask(false)}
                  className="px-4 py-2 rounded bg-neutral-800 hover:bg-neutral-700 transition-colors text-sm"
                >
                  Отмена
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Ошибка */}
        {error && (
          <div className="flex-shrink-0 mx-6 mt-4 p-3 rounded-lg bg-red-900/20 border border-red-800/50 flex items-center justify-between">
            <p className="text-red-400 text-sm">{error}</p>
            <button
              onClick={clearError}
              className="text-red-400 hover:text-red-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Таблица заданий */}
        <div className="flex-1 overflow-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12 text-neutral-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Задания не найдены</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-neutral-900/95 backdrop-blur-sm">
                  <tr className="border-b border-neutral-800/50">
                    <th className="text-left p-3 text-neutral-400 font-medium">
                      №
                    </th>
                    <th className="text-left p-3 text-neutral-400 font-medium">
                      Наименование задания
                    </th>
                    <th className="text-left p-3 text-neutral-400 font-medium">
                      Статус
                    </th>
                    <th className="text-left p-3 text-neutral-400 font-medium">
                      Приоритет
                    </th>
                    <th className="text-left p-3 text-neutral-400 font-medium">
                      План. дата начала
                    </th>
                    <th className="text-left p-3 text-neutral-400 font-medium">
                      План. дата окончания
                    </th>
                    <th className="text-left p-3 text-neutral-400 font-medium">
                      Прогресс
                    </th>
                    <th className="text-left p-3 text-neutral-400 font-medium">
                      План. часы
                    </th>
                    <th className="text-left p-3 text-neutral-400 font-medium">
                      Категория
                    </th>
                    <th className="text-center p-3 text-neutral-400 font-medium">
                      Действия
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr
                      key={task.id}
                      className="border-b border-neutral-800/30 hover:bg-neutral-800/30 transition-colors"
                    >
                      {editingTask === task.id ? (
                        // Режим редактирования
                        <>
                          <td className="p-3">
                            <input
                              type="text"
                              value={editForm.task_number ?? task.task_number}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  task_number: e.target.value,
                                })
                              }
                              className="w-full px-2 py-1 rounded bg-black/50 border border-neutral-700/50 text-xs"
                            />
                          </td>
                          <td className="p-3">
                            <input
                              type="text"
                              value={editForm.task_name ?? task.task_name}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  task_name: e.target.value,
                                })
                              }
                              className="w-full px-2 py-1 rounded bg-black/50 border border-neutral-700/50 text-xs"
                            />
                          </td>
                          <td className="p-3">
                            <select
                              value={editForm.status ?? task.status}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  status: e.target.value as TaskStatus,
                                })
                              }
                              className="px-2 py-1 rounded bg-black/50 border border-neutral-700/50 text-xs"
                            >
                              <option value="pending">Ожидает</option>
                              <option value="in_progress">В работе</option>
                              <option value="completed">Выполнено</option>
                              <option value="overdue">Просрочено</option>
                              <option value="cancelled">Отменено</option>
                            </select>
                          </td>
                          <td className="p-3">
                            <select
                              value={editForm.priority ?? task.priority}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  priority: e.target.value as TaskPriority,
                                })
                              }
                              className="px-2 py-1 rounded bg-black/50 border border-neutral-700/50 text-xs"
                            >
                              <option value="low">Низкий</option>
                              <option value="medium">Средний</option>
                              <option value="high">Высокий</option>
                            </select>
                          </td>
                          <td className="p-3">
                            <input
                              type="date"
                              value={
                                editForm.planned_start ?? task.planned_start
                              }
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  planned_start: e.target.value,
                                })
                              }
                              className="px-2 py-1 rounded bg-black/50 border border-neutral-700/50 text-xs"
                            />
                          </td>
                          <td className="p-3">
                            <input
                              type="date"
                              value={editForm.planned_end ?? task.planned_end}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  planned_end: e.target.value,
                                })
                              }
                              className="px-2 py-1 rounded bg-black/50 border border-neutral-700/50 text-xs"
                            />
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={editForm.progress ?? task.progress}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  progress: Number(e.target.value),
                                })
                              }
                              className="w-full px-2 py-1 rounded bg-black/50 border border-neutral-700/50 text-xs"
                            />
                          </td>
                          <td className="p-3">
                            <input
                              type="number"
                              min="0"
                              value={
                                editForm.estimated_hours ?? task.estimated_hours
                              }
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  estimated_hours: Number(e.target.value),
                                })
                              }
                              className="w-full px-2 py-1 rounded bg-black/50 border border-neutral-700/50 text-xs"
                            />
                          </td>
                          <td className="p-3">
                            <input
                              type="text"
                              value={editForm.category ?? task.category ?? ""}
                              onChange={(e) =>
                                setEditForm({
                                  ...editForm,
                                  category: e.target.value,
                                })
                              }
                              placeholder="ТО, ремонт..."
                              className="w-full px-2 py-1 rounded bg-black/50 border border-neutral-700/50 text-xs"
                            />
                          </td>
                          <td className="p-3">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleSaveEdit(task.id)}
                                className="p-1.5 rounded hover:bg-green-900/30 text-green-500 transition-colors"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setEditingTask(null);
                                  setEditForm({});
                                }}
                                className="p-1.5 rounded hover:bg-neutral-800/50 text-neutral-400 transition-colors"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </>
                      ) : (
                        // Режим просмотра
                        <>
                          <td className="p-3 text-neutral-300">
                            {task.task_number}
                          </td>
                          <td className="p-3">
                            <div>
                              <div className="text-white font-medium">
                                {task.task_name}
                              </div>
                              {task.task_description && (
                                <div className="text-xs text-neutral-500 mt-1">
                                  {task.task_description}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-3">{getStatusBadge(task.status)}</td>
                          <td className="p-3">
                            {getPriorityBadge(task.priority)}
                          </td>
                          <td className="p-3 text-neutral-300 text-xs">
                            {task.planned_start}
                          </td>
                          <td className="p-3 text-neutral-300 text-xs">
                            {task.planned_end}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 rounded-full bg-neutral-800">
                                <div
                                  className={`h-full rounded-full ${
                                    task.progress >= 80
                                      ? "bg-green-500"
                                      : task.progress >= 60
                                        ? "bg-yellow-500"
                                        : task.progress >= 40
                                          ? "bg-orange-500"
                                          : "bg-red-500"
                                  }`}
                                  style={{ width: `${task.progress}%` }}
                                />
                              </div>
                              <span className="text-xs text-neutral-400 w-8">
                                {task.progress}%
                              </span>
                            </div>
                          </td>
                          <td className="p-3 text-neutral-300">
                            {task.estimated_hours}
                          </td>
                          <td className="p-3 text-neutral-400 text-xs">
                            {task.category || "-"}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingTask(task.id);
                                  setEditForm({});
                                }}
                                className="p-1.5 rounded hover:bg-blue-900/30 text-blue-500 transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteTask(task.id)}
                                className="p-1.5 rounded hover:bg-red-900/30 text-red-500 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
