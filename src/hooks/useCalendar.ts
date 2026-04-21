"use client";

import { useState, useCallback, useEffect } from "react";
import type { CalendarEvent, Category } from "@/types/calendar";
import * as storage from "@/lib/storage";

export function useCalendar(userId: string | undefined) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!userId) return;
    async function load() {
      const [cats, evts] = await Promise.all([
        storage.getCategories(userId!),
        storage.getEvents(userId!),
      ]);
      setCategories(cats);
      setEvents(evts);
      setIsLoaded(true);
    }
    load();
  }, [userId]);

  const addEvent = useCallback(async (event: Omit<CalendarEvent, "id">) => {
    if (!userId) return;
    const newEvent = await storage.addEvent(event, userId);
    setEvents((prev) => [...prev, newEvent]);
  }, [userId]);

  const updateEvent = useCallback(async (id: string, updates: Partial<CalendarEvent>) => {
    await storage.updateEvent(id, updates);
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
    );
  }, []);

  const deleteEvent = useCallback(async (id: string) => {
    await storage.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const getEventsForDate = useCallback(
    (dateKey: string) => {
      return events
        .filter((e) => e.date === dateKey)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
    },
    [events]
  );

  const addCategory = useCallback(async (category: Omit<Category, "id">) => {
    if (!userId) return;
    const newCat = await storage.addCategory(category, userId);
    setCategories((prev) => [...prev, newCat]);
  }, [userId]);

  const updateCategory = useCallback(async (id: string, updates: Partial<Category>) => {
    await storage.updateCategory(id, updates);
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  }, []);

  const deleteCategory = useCallback(async (id: string) => {
    await storage.deleteCategory(id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setEvents((prev) => prev.filter((e) => e.categoryId !== id));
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
