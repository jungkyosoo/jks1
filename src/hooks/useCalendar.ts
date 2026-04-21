"use client";

import { useState, useCallback, useEffect } from "react";
import type { CalendarEvent, Category } from "@/types/calendar";
import { getEvents, saveEvents, getCategories, saveCategories } from "@/lib/storage";

export function useCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setEvents(getEvents());
    setCategories(getCategories());
    setIsLoaded(true);
  }, []);

  const addEvent = useCallback((event: Omit<CalendarEvent, "id">) => {
    const newEvent: CalendarEvent = {
      ...event,
      id: crypto.randomUUID(),
    };
    setEvents((prev) => {
      const next = [...prev, newEvent];
      saveEvents(next);
      return next;
    });
  }, []);

  const updateEvent = useCallback((id: string, updates: Partial<CalendarEvent>) => {
    setEvents((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...updates } : e));
      saveEvents(next);
      return next;
    });
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveEvents(next);
      return next;
    });
  }, []);

  const getEventsForDate = useCallback(
    (dateKey: string) => {
      return events
        .filter((e) => e.date === dateKey)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
    },
    [events]
  );

  const addCategory = useCallback((category: Omit<Category, "id">) => {
    const newCat: Category = {
      ...category,
      id: crypto.randomUUID(),
    };
    setCategories((prev) => {
      const next = [...prev, newCat];
      saveCategories(next);
      return next;
    });
  }, []);

  const updateCategory = useCallback((id: string, updates: Partial<Category>) => {
    setCategories((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...updates } : c));
      saveCategories(next);
      return next;
    });
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveCategories(next);
      return next;
    });
    setEvents((prev) => {
      const next = prev.filter((e) => e.categoryId !== id);
      saveEvents(next);
      return next;
    });
  }, []);

  const getCategoryById = useCallback(
    (id: string) => categories.find((c) => c.id === id),
    [categories]
  );

  return {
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
    getCategoryById,
  };
}
