"use client";

import { cn } from "@/lib/utils";
import { isSameMonthDay, isTodayDate, formatDateKey } from "@/lib/calendar";
import type { CalendarEvent, Category } from "@/types/calendar";

interface DayCellProps {
  day: Date;
  currentMonth: Date;
  selectedDate: string | null;
  events: CalendarEvent[];
  categories: Category[];
  onSelect: (dateKey: string) => void;
  onDoubleClick: (dateKey: string) => void;
}

export function DayCell({
  day,
  currentMonth,
  selectedDate,
  events,
  categories,
  onSelect,
  onDoubleClick,
}: DayCellProps) {
  const dateKey = formatDateKey(day);
  const isCurrentMonth = isSameMonthDay(day, currentMonth);
  const isToday = isTodayDate(day);
  const isSelected = selectedDate === dateKey;
  const dayEvents = events.filter((e) => e.date === dateKey);
  const dayOfWeek = day.getDay();

  const getCategoryColor = (categoryId: string) => {
    return categories.find((c) => c.id === categoryId)?.color || "#94a3b8";
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(dateKey)}
      onDoubleClick={() => onDoubleClick(dateKey)}
      className={cn(
        "relative flex flex-col items-start p-1.5 sm:p-2 min-h-[72px] sm:min-h-[100px] border-b border-r border-gray-100 transition-all duration-150 text-left group",
        isCurrentMonth ? "bg-white" : "bg-gray-50/50",
        isSelected && "bg-coral-50/60 ring-2 ring-inset ring-coral-300",
        !isSelected && isCurrentMonth && "hover:bg-gray-50",
      )}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-medium transition-colors",
          isToday && "bg-coral-500 text-white font-bold shadow-sm",
          !isToday && isCurrentMonth && dayOfWeek === 0 && "text-red-400",
          !isToday && isCurrentMonth && dayOfWeek === 6 && "text-blue-400",
          !isToday && isCurrentMonth && dayOfWeek !== 0 && dayOfWeek !== 6 && "text-gray-700",
          !isCurrentMonth && "text-gray-300",
        )}
      >
        {day.getDate()}
      </span>
      <div className="flex flex-col gap-0.5 mt-1 w-full overflow-hidden">
        {dayEvents.slice(0, 3).map((event) => (
          <div
            key={event.id}
            className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] sm:text-xs leading-tight truncate"
            style={{
              backgroundColor: getCategoryColor(event.categoryId) + "18",
              color: getCategoryColor(event.categoryId),
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: getCategoryColor(event.categoryId) }}
            />
            <span className="truncate font-medium">{event.title}</span>
          </div>
        ))}
        {dayEvents.length > 3 && (
          <span className="text-[10px] text-gray-400 pl-1">
            +{dayEvents.length - 3}개
          </span>
        )}
      </div>
    </button>
  );
}
