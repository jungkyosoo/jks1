"use client";

import { Clock, FileText, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CalendarEvent, Category } from "@/types/calendar";

interface EventPanelProps {
  dateKey: string;
  events: CalendarEvent[];
  categories: Category[];
  onAddEvent: () => void;
  onEditEvent: (event: CalendarEvent) => void;
  onClose: () => void;
}

export function EventPanel({
  dateKey,
  events,
  categories,
  onAddEvent,
  onEditEvent,
  onClose,
}: EventPanelProps) {
  const formattedDate = new Date(dateKey + "T00:00:00").toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  });

  const getCategoryColor = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.color || "#94a3b8";

  const getCategoryName = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.name || "기타";

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden animate-slide-up">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div>
          <h2 className="font-semibold text-gray-900">{formattedDate}</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {events.length > 0 ? `${events.length}개의 일정` : "일정 없음"}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button size="icon-sm" variant="ghost" onClick={onAddEvent}>
            <Plus className="w-4 h-4" />
          </Button>
          <Button size="icon-sm" variant="ghost" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
            <CalendarIcon className="w-6 h-6 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400 mb-3">등록된 일정이 없어요</p>
          <Button size="sm" onClick={onAddEvent}>
            <Plus className="w-3.5 h-3.5 mr-1" />
            일정 추가
          </Button>
        </div>
      ) : (
        <div className="p-3 space-y-2 max-h-[320px] overflow-y-auto scrollbar-thin">
          {events.map((event) => {
            const color = getCategoryColor(event.categoryId);
            return (
              <button
                key={event.id}
                type="button"
                onClick={() => onEditEvent(event)}
                className="w-full text-left p-3 rounded-xl border-2 border-transparent hover:border-gray-100 transition-all group"
                style={{ backgroundColor: color + "08" }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-1 h-full min-h-[40px] rounded-full shrink-0 mt-0.5"
                    style={{ backgroundColor: color }}
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-gray-900 truncate">
                      {event.title}
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        {event.startTime} - {event.endTime}
                      </span>
                      <span
                        className="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                        style={{
                          color: color,
                          backgroundColor: color + "18",
                        }}
                      >
                        {getCategoryName(event.categoryId)}
                      </span>
                    </div>
                    {event.memo && (
                      <p className="mt-1.5 text-xs text-gray-400 flex items-start gap-1 line-clamp-2">
                        <FileText className="w-3 h-3 shrink-0 mt-0.5" />
                        {event.memo}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
      />
    </svg>
  );
}
