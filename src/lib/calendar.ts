import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from "date-fns";
import { ko } from "date-fns/locale";

export function getCalendarDays(date: Date): Date[] {
  const start = startOfWeek(startOfMonth(date), { weekStartsOn: 0 });
  const end = endOfWeek(endOfMonth(date), { weekStartsOn: 0 });
  return eachDayOfInterval({ start, end });
}

export function formatMonthYear(date: Date): string {
  return format(date, "yyyy년 M월", { locale: ko });
}

export function getNextMonth(date: Date): Date {
  return addMonths(date, 1);
}

export function getPrevMonth(date: Date): Date {
  return subMonths(date, 1);
}

export function isSameMonthDay(day: Date, currentMonth: Date): boolean {
  return isSameMonth(day, currentMonth);
}

export function isTodayDate(day: Date): boolean {
  return isToday(day);
}

export function isSameDayDate(a: Date, b: Date): boolean {
  return isSameDay(a, b);
}

export function formatDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
