export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  categoryId: string;
  memo: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "work", name: "업무", color: "#0ea5e9" },
  { id: "personal", name: "개인", color: "#a855f7" },
  { id: "meeting", name: "미팅", color: "#ff5733" },
  { id: "health", name: "건강", color: "#14b8a6" },
  { id: "study", name: "공부", color: "#f59e0b" },
];

export const CATEGORY_COLORS = [
  "#0ea5e9", "#a855f7", "#ff5733", "#14b8a6", "#f59e0b",
  "#ec4899", "#8b5cf6", "#06b6d4", "#84cc16", "#f97316",
  "#6366f1", "#10b981", "#ef4444", "#3b82f6", "#d946ef",
];
