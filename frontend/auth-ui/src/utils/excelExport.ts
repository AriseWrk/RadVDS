import * as XLSX from "xlsx";
import type { Engineer, EngineerTask } from "../types/engineer";

/**
 * Экспорт списка заданий инженеров в Excel файл
 */
export function exportTasksToExcel(tasks: EngineerTask[], filename?: string) {
  // Подготовка данных
  const data = tasks.map((task) => ({
    "№ задания": task.task_number,
    "Наименование": task.task_name,
    "Описание": task.task_description || "",
    "Статус": getStatusLabel(task.status),
    "Приоритет": getPriorityLabel(task.priority),
    "План. дата начала": task.planned_start,
    "План. дата окончания": task.planned_end,
    "Факт. дата начала": task.actual_start || "",
    "Факт. дата окончания": task.actual_end || "",
    "Прогресс (%)": task.progress,
    "План. часы": task.estimated_hours,
    "Факт. часы": task.actual_hours || "",
    "Категория": task.category || "",
    "Подразделение": task.department || "",
    "Ответственный": task.responsible_person || "",
    "Назначено": task.assigned_by || "",
  }));

  // Создание книги
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);

  // Настройка ширирины колонок
  ws["!cols"] = [
    { wch: 12 },  // № задания
    { wch: 35 },  // Наименование
    { wch: 30 },  // Описание
    { wch: 12 },  // Статус
    { wch: 12 },  // Приоритет
    { wch: 14 },  // План. дата начала
    { wch: 14 },  // План. дата окончания
    { wch: 14 },  // Факт. дата начала
    { wch: 14 },  // Факт. дата окончания
    { wch: 12 },  // Прогресс
    { wch: 12 },  // План. часы
    { wch: 12 },  // Факт. часы
    { wch: 15 },  // Категория
    { wch: 20 },  // Подразделение
    { wch: 20 },  // Ответственный
    { wch: 20 },  // Назначено
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Задания");

  // Сохранение файла
  XLSX.writeFile(wb, filename || "engineers_tasks.xlsx");
}

/**
 * Экспорт плана конкретного инженера в Excel файл
 */
export function exportEngineerPlanToExcel(
  engineer: Engineer,
  tasks: EngineerTask[]
) {
  const fullName = `${engineer.last_name} ${engineer.first_name}${
    engineer.middle_name ? ` ${engineer.middle_name}` : ""
  }`;

  // Основная информация
  const infoData = [
    { "Параметр": "ФИО", "Значение": fullName },
    { "Параметр": "Должность", "Значение": engineer.position },
    { "Параметр": "Подразделение", "Значение": engineer.department },
    { "Параметр": "Email", "Значение": engineer.email },
    { "Параметр": "Телефон", "Значение": engineer.phone_work || "" },
    { "Параметр": "Специализация", "Значение": engineer.specialization || "" },
    { "Параметр": "Всего заданий", "Значение": engineer.total_tasks },
    { "Параметр": "Выполнено", "Значение": engineer.completed_tasks },
    { "Параметр": "В работе", "Значение": engineer.in_progress_tasks },
    { "Параметр": "Просрочено", "Значение": engineer.overdue_tasks },
    { "Параметр": "% выполнения", "Значение": `${engineer.completion_rate}%` },
  ];

  // Данные заданий
  const tasksData = tasks.map((task) => ({
    "№ задания": task.task_number,
    "Наименование": task.task_name,
    "Описание": task.task_description || "",
    "Статус": getStatusLabel(task.status),
    "Приоритет": getPriorityLabel(task.priority),
    "План. дата начала": task.planned_start,
    "План. дата окончания": task.planned_end,
    "Факт. дата начала": task.actual_start || "",
    "Факт. дата окончания": task.actual_end || "",
    "Прогресс (%)": task.progress,
    "План. часы": task.estimated_hours,
    "Факт. часы": task.actual_hours || "",
    "Категория": task.category || "",
    "Ответственный": task.responsible_person || "",
  }));

  // Создание книги
  const wb = XLSX.utils.book_new();

  // Лист с информацией
  const wsInfo = XLSX.utils.json_to_sheet(infoData);
  wsInfo["!cols"] = [{ wch: 20 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, wsInfo, "Информация");

  // Лист с заданиями
  const wsTasks = XLSX.utils.json_to_sheet(tasksData);
  wsTasks["!cols"] = [
    { wch: 12 },
    { wch: 35 },
    { wch: 30 },
    { wch: 12 },
    { wch: 12 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 15 },
    { wch: 20 },
  ];
  XLSX.utils.book_append_sheet(wb, wsTasks, "План заданий");

  // Сохранение файла
  XLSX.writeFile(wb, `plan_${fullName}.xlsx`);
}

/**
 * Экспорт общего дашборда инженеров в Excel
 */
export function exportEngineersDashboardToExcel(engineers: Engineer[]) {
  const data = engineers.map((eng) => {
    const fullName = `${eng.last_name} ${eng.first_name}${
      eng.middle_name ? ` ${eng.middle_name}` : ""
    }`;
    return {
      "ФИО": fullName,
      "Должность": eng.position,
      "Подразделение": eng.department,
      "Специализация": eng.specialization || "",
      "Email": eng.email,
      "Телефон": eng.phone_work || "",
      "Всего заданий": eng.total_tasks,
      "Выполнено": eng.completed_tasks,
      "В работе": eng.in_progress_tasks,
      "Просрочено": eng.overdue_tasks,
      "% выполнения": `${eng.completion_rate}%`,
      "Статус": eng.is_active ? "Активен" : "Неактивен",
    };
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);

  ws["!cols"] = [
    { wch: 30 },  // ФИО
    { wch: 20 },  // Должность
    { wch: 20 },  // Подразделение
    { wch: 20 },  // Специализация
    { wch: 25 },  // Email
    { wch: 15 },  // Телефон
    { wch: 12 },  // Всего заданий
    { wch: 12 },  // Выполнено
    { wch: 12 },  // В работе
    { wch: 12 },  // Просрочено
    { wch: 12 },  // % выполнения
    { wch: 12 },  // Статус
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Инженеры");
  XLSX.writeFile(wb, "engineers_dashboard.xlsx");
}

// Вспомогательные функции
function getStatusLabel(status: EngineerTask["status"]): string {
  const labels: Record<EngineerTask["status"], string> = {
    completed: "Выполнено",
    in_progress: "В работе",
    pending: "Ожидает",
    overdue: "Просрочено",
    cancelled: "Отменено",
  };
  return labels[status];
}

function getPriorityLabel(priority: EngineerTask["priority"]): string {
  const labels: Record<EngineerTask["priority"], string> = {
    high: "Высокий",
    medium: "Средний",
    low: "Низкий",
  };
  return labels[priority];
}
