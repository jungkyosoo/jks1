"use client";

import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMonthYear, getNextMonth, getPrevMonth } from "@/lib/calendar";

interface CalendarHeaderProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
}

export function CalendarHeader({ currentDate, onDateChange }: CalendarHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-coral-400 to-coral-500 text-white shadow-sm">
          <CalendarDays className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {formatMonthYear(currentDate)}
          </h1>
          <p className="text-xs text-gray-400 font-medium">CalMemo</p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onDateChange(getPrevMonth(currentDate))}
          aria-label="이전 달"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDateChange(new Date())}
          className="text-xs font-semibold text-coral-500 hover:text-coral-600 hover:bg-coral-50"
        >
          오늘
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onDateChange(getNextMonth(currentDate))}
          aria-label="다음 달"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
