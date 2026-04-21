"use client";

import { useState, useCallback } from "react";
import { useCalendar } from "@/hooks/useCalendar";
import { useAuth } from "@/hooks/useAuth";
import { CalendarHeader } from "@/components/calendar/CalendarHeader";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { EventPanel } from "@/components/calendar/EventPanel";
import { EventDialog } from "@/components/calendar/EventDialog";
import { CategoryManager } from "@/components/calendar/CategoryManager";
import { UserProfile } from "@/components/calendar/UserProfile";
import { Button } from "@/components/ui/button";
import { Settings2, Plus } from "lucide-react";
import type { CalendarEvent } from "@/types/calendar";

export default function Home() {
  const { user, loading: authLoading, logout } = useAuth();

  const {
    currentDate,
    setCurrentDate,
    events,
    categories,
    selectedDate,
    setSelectedDate,
    isLoaded,
    addEvent,
    updateEvent,
    deleteEvent,
    getEventsForDate,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useCalendar(user?.id);

  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [dialogDate, setDialogDate] = useState("");

  const handleSelectDate = useCallback(
    (dateKey: string) => {
      setSelectedDate(dateKey);
    },
    [setSelectedDate]
  );

  const handleDoubleClickDate = useCallback(
    (dateKey: string) => {
      setSelectedDate(dateKey);
      setDialogDate(dateKey);
      setEditingEvent(null);
      setEventDialogOpen(true);
    },
    [setSelectedDate]
  );

  const handleAddEvent = useCallback(() => {
    if (!selectedDate) return;
    setDialogDate(selectedDate);
    setEditingEvent(null);
    setEventDialogOpen(true);
  }, [selectedDate]);

  const handleEditEvent = useCallback((event: CalendarEvent) => {
    setEditingEvent(event);
    setDialogDate(event.date);
    setEventDialogOpen(true);
  }, []);

  if (authLoading || !isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-3 border-coral-200 border-t-coral-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top gradient bar */}
      <div className="h-1 bg-gradient-to-r from-coral-400 via-lavender-400 to-sky-400" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header bar */}
        <div className="flex items-center justify-between mb-6">
          <CalendarHeader currentDate={currentDate} onDateChange={setCurrentDate} />
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCategoryDialogOpen(true)}
              className="hidden sm:flex"
            >
              <Settings2 className="w-3.5 h-3.5 mr-1.5" />
              카테고리
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setCategoryDialogOpen(true)}
              className="sm:hidden"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </Button>
            {user && <UserProfile user={user} onLogout={logout} />}
          </div>
        </div>

        {/* Category chips */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 scrollbar-thin">
          {categories.map((cat) => (
            <span
              key={cat.id}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0"
              style={{
                color: cat.color,
                backgroundColor: cat.color + "15",
              }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              {cat.name}
            </span>
          ))}
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
          {/* Calendar */}
          <CalendarGrid
            currentDate={currentDate}
            selectedDate={selectedDate}
            events={events}
            categories={categories}
            onSelectDate={handleSelectDate}
            onDoubleClickDate={handleDoubleClickDate}
          />

          {/* Side panel */}
          <div className="space-y-4">
            {selectedDate ? (
              <EventPanel
                dateKey={selectedDate}
                events={getEventsForDate(selectedDate)}
                categories={categories}
                onAddEvent={handleAddEvent}
                onEditEvent={handleEditEvent}
                onClose={() => setSelectedDate(null)}
              />
            ) : (
              <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-coral-50 to-lavender-50 flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-7 h-7 text-coral-400" />
                </div>
                <h3 className="font-semibold text-gray-700 mb-1">날짜를 선택하세요</h3>
                <p className="text-sm text-gray-400">
                  날짜를 클릭하면 일정을 확인하고,
                  <br />
                  더블클릭하면 바로 일정을 추가할 수 있어요.
                </p>
              </div>
            )}

            {/* Quick stats */}
            <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-4">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                이번 달 요약
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gradient-to-br from-sky-50 to-sky-100/50 rounded-xl p-3">
                  <p className="text-2xl font-bold text-sky-600">
                    {events.filter((e) => {
                      const d = new Date(e.date + "T00:00:00");
                      return (
                        d.getMonth() === currentDate.getMonth() &&
                        d.getFullYear() === currentDate.getFullYear()
                      );
                    }).length}
                  </p>
                  <p className="text-[11px] font-medium text-sky-400">전체 일정</p>
                </div>
                <div className="bg-gradient-to-br from-lavender-50 to-lavender-100/50 rounded-xl p-3">
                  <p className="text-2xl font-bold text-lavender-600">
                    {categories.length}
                  </p>
                  <p className="text-[11px] font-medium text-lavender-400">카테고리</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Event Dialog */}
      <EventDialog
        open={eventDialogOpen}
        onOpenChange={setEventDialogOpen}
        date={dialogDate}
        categories={categories}
        event={editingEvent}
        onSave={addEvent}
        onUpdate={updateEvent}
        onDelete={deleteEvent}
      />

      {/* Category Manager */}
      <CategoryManager
        open={categoryDialogOpen}
        onOpenChange={setCategoryDialogOpen}
        categories={categories}
        onAdd={addCategory}
        onUpdate={updateCategory}
        onDelete={deleteCategory}
      />
    </div>
  );
}
