import { supabase } from "@/lib/supabase";
import type { CalendarEvent, Category } from "@/types/calendar";

// ── Categories ──

export async function getCategories(userId: string): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, color")
    .eq("user_id", userId)
    .order("created_at");
  if (error) throw error;
  return data ?? [];
}

export async function addCategory(cat: Omit<Category, "id">, userId: string): Promise<Category> {
  const { data, error } = await supabase
    .from("categories")
    .insert({ name: cat.name, color: cat.color, user_id: userId })
    .select("id, name, color")
    .single();
  if (error) throw error;
  return data;
}

export async function updateCategory(id: string, updates: Partial<Category>): Promise<void> {
  const { error } = await supabase
    .from("categories")
    .update(updates)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteCategory(id: string): Promise<void> {
  await supabase.from("events").delete().eq("category_id", id);
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw error;
}

// ── Events ──

export async function getEvents(userId: string): Promise<CalendarEvent[]> {
  const { data, error } = await supabase
    .from("events")
    .select("id, title, date, start_time, end_time, category_id, memo")
    .eq("user_id", userId)
    .order("start_time");
  if (error) throw error;
  return (data ?? []).map((e) => ({
    id: e.id,
    title: e.title,
    date: e.date,
    startTime: e.start_time,
    endTime: e.end_time,
    categoryId: e.category_id ?? "",
    memo: e.memo ?? "",
  }));
}

export async function addEvent(event: Omit<CalendarEvent, "id">, userId: string): Promise<CalendarEvent> {
  const { data, error } = await supabase
    .from("events")
    .insert({
      title: event.title,
      date: event.date,
      start_time: event.startTime,
      end_time: event.endTime,
      category_id: event.categoryId || null,
      memo: event.memo,
      user_id: userId,
    })
    .select("id, title, date, start_time, end_time, category_id, memo")
    .single();
  if (error) throw error;
  return {
    id: data.id,
    title: data.title,
    date: data.date,
    startTime: data.start_time,
    endTime: data.end_time,
    categoryId: data.category_id ?? "",
    memo: data.memo ?? "",
  };
}

export async function updateEvent(id: string, updates: Partial<CalendarEvent>): Promise<void> {
  const row: Record<string, unknown> = {};
  if (updates.title !== undefined) row.title = updates.title;
  if (updates.date !== undefined) row.date = updates.date;
  if (updates.startTime !== undefined) row.start_time = updates.startTime;
  if (updates.endTime !== undefined) row.end_time = updates.endTime;
  if (updates.categoryId !== undefined) row.category_id = updates.categoryId || null;
  if (updates.memo !== undefined) row.memo = updates.memo;

  const { error } = await supabase.from("events").update(row).eq("id", id);
  if (error) throw error;
}

export async function deleteEvent(id: string): Promise<void> {
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw error;
}
