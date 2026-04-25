import { User, Mail, Phone, Building2, ClipboardCheck, TrendingUp, AlertCircle } from "lucide-react";
import type { Engineer } from "../types/engineer";

interface EngineerCardProps {
  engineer: Engineer;
  onViewPlan: (engineer: Engineer) => void;
}

export function EngineerCard({ engineer, onViewPlan }: EngineerCardProps) {
  const fullName = `${engineer.last_name} ${engineer.first_name}${
    engineer.middle_name ? ` ${engineer.middle_name}` : ""
  }`;

  // Цвет статуса выполнения
  const getCompletionRateColor = (rate: number) => {
    if (rate >= 80) return "text-green-500";
    if (rate >= 60) return "text-yellow-500";
    if (rate >= 40) return "text-orange-500";
    return "text-red-500";
  };

  const getCompletionBarColor = (rate: number) => {
    if (rate >= 80) return "bg-green-500";
    if (rate >= 60) return "bg-yellow-500";
    if (rate >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  return (
    <div className="group relative rounded-xl bg-neutral-900/60 backdrop-blur-sm border border-neutral-700/50 hover:border-red-700/50 transition-all duration-300 hover:shadow-lg hover:shadow-red-900/20 overflow-hidden">
      {/* Верхняя полоска с прогрессом */}
      <div className="h-1 bg-neutral-800">
        <div
          className={`h-full ${getCompletionBarColor(engineer.completion_rate)} transition-all duration-500`}
          style={{ width: `${engineer.completion_rate}%` }}
        />
      </div>

      <div className="p-5">
        {/* Аватар и имя */}
        <div className="flex items-start gap-3 mb-4">
          <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gradient-to-br from-red-900/50 to-red-800/30 border border-red-800/30 flex items-center justify-center">
            <User className="w-6 h-6 text-red-500" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-white truncate group-hover:text-red-400 transition-colors">
              {fullName}
            </h3>
            <p className="text-sm text-neutral-400 mt-0.5">{engineer.position}</p>
          </div>
        </div>

        {/* Подразделение */}
        <div className="flex items-center gap-2 mb-3 text-xs text-neutral-400">
          <Building2 className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
          <span className="truncate">{engineer.department}</span>
        </div>

        {/* Контакты */}
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <Mail className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
            <span className="truncate">{engineer.email}</span>
          </div>
          {engineer.phone_work && (
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <Phone className="w-3.5 h-3.5 text-neutral-500 flex-shrink-0" />
              <span>{engineer.phone_work}</span>
            </div>
          )}
        </div>

        {/* Статистика */}
        <div className="grid grid-cols-2 gap-2 mb-4 pt-4 border-t border-neutral-800/50">
          <div className="text-center p-2 rounded bg-neutral-800/30">
            <div className="text-lg font-bold text-white">{engineer.total_tasks}</div>
            <div className="text-xs text-neutral-500">Всего</div>
          </div>
          <div className="text-center p-2 rounded bg-neutral-800/30">
            <div className="text-lg font-bold text-green-500">{engineer.completed_tasks}</div>
            <div className="text-xs text-neutral-500">Выполнено</div>
          </div>
        </div>

        {/* Прогресс выполнения */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs text-neutral-400">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Выполнение</span>
            </div>
            <span className={`text-sm font-bold ${getCompletionRateColor(engineer.completion_rate)}`}>
              {engineer.completion_rate}%
            </span>
          </div>
        </div>

        {/* Просроченные задания */}
        {engineer.overdue_tasks > 0 && (
          <div className="flex items-center gap-2 mb-3 p-2 rounded bg-red-900/20 border border-red-800/30">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span className="text-xs text-red-400">
              {engineer.overdue_tasks} просрочено
            </span>
          </div>
        )}

        {/* Кнопка просмотра плана */}
        <button
          onClick={() => onViewPlan(engineer)}
          className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-r from-red-900/50 to-red-800/30 hover:from-red-800/50 hover:to-red-700/30 border border-red-800/30 hover:border-red-700/50 transition-all duration-200 text-sm font-medium flex items-center justify-center gap-2 group/btn"
        >
          <ClipboardCheck className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
          <span>Открыть план заданий</span>
        </button>
      </div>
    </div>
  );
}
