"use client";

import { WEEKDAY_LABELS, getCalendarDays } from "@/lib/calendar";
import { DayCell } from "./DayCell";
import type { CalendarEvent, Category } from "@/types/calendar";
import { cn } from "@/lib/utils";

interface CalendarGridProps {
  currentDate: Date;
  selectedDate: string | null;
  events: CalendarEvent[];
  categories: Category[];
  onSelectDate: (dateKey: string) => void;
  onDoubleClickDate: (dateKey: string) => void;
}

export function CalendarGrid({
  currentDate,
  selectedDate,
  events,
  categories,
  onSelectDate,
  onDoubleClickDate,
}: CalendarGridProps) {
  const days = getCalendarDays(currentDate);

  return (
    <div className="bg-white rounded-2xl shadow-card overflow-hidden border border-gray-100">
      <div className="grid grid-cols-7 border-b border-gray-100">
        {WEEKDAY_LABELS.map((label, i) => (
          <div
            key={label}
            className={cn(
              "py-3 text-center text-xs font-semibold tracking-wide uppercase",
              i === 0 && "text-red-400",
              i === 6 && "text-blue-400",
              i !== 0 && i !== 6 && "text-gray-400",
            )}
          >
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => (
          <DayCell
            key={day.toISOString()}
            day={day}
            currentMonth={currentDate}
            selectedDate={selectedDate}
            events={events}
            categories={categories}
            onSelect={onSelectDate}
            onDoubleClick={onDoubleClickDate}
          />
        ))}
      </div>
    </div>
  );
}
