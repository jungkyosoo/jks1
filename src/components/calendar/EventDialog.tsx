"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CalendarEvent, Category } from "@/types/calendar";
import { cn } from "@/lib/utils";

interface EventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: string;
  categories: Category[];
  event?: CalendarEvent | null;
  onSave: (data: Omit<CalendarEvent, "id">) => void;
  onUpdate?: (id: string, data: Partial<CalendarEvent>) => void;
  onDelete?: (id: string) => void;
}

export function EventDialog({
  open,
  onOpenChange,
  date,
  categories,
  event,
  onSave,
  onUpdate,
  onDelete,
}: EventDialogProps) {
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [memo, setMemo] = useState("");

  useEffect(() => {
    if (event) {
      setTitle(event.title);
      setStartTime(event.startTime);
      setEndTime(event.endTime);
      setCategoryId(event.categoryId);
      setMemo(event.memo);
    } else {
      setTitle("");
      setStartTime("09:00");
      setEndTime("10:00");
      setCategoryId(categories[0]?.id || "");
      setMemo("");
    }
  }, [event, categories, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (event && onUpdate) {
      onUpdate(event.id, { title, startTime, endTime, categoryId, memo });
    } else {
      onSave({ title, date, startTime, endTime, categoryId, memo });
    }
    onOpenChange(false);
  };

  const formattedDate = date
    ? new Date(date + "T00:00:00").toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "short",
      })
    : "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{event ? "일정 수정" : "새 일정"}</DialogTitle>
          <DialogDescription>{formattedDate}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">제목</Label>
            <Input
              id="title"
              placeholder="일정 제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="startTime">시작</Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">종료</Label>
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>카테고리</Label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all border-2",
                    categoryId === cat.id
                      ? "border-current shadow-sm scale-105"
                      : "border-transparent bg-gray-50 hover:bg-gray-100"
                  )}
                  style={
                    categoryId === cat.id
                      ? { color: cat.color, backgroundColor: cat.color + "15", borderColor: cat.color }
                      : { color: cat.color }
                  }
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="memo">메모</Label>
            <Textarea
              id="memo"
              placeholder="메모를 입력하세요 (선택)"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-2 pt-2">
            {event && onDelete && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => {
                  onDelete(event.id);
                  onOpenChange(false);
                }}
              >
                삭제
              </Button>
            )}
            <div className="flex-1" />
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              취소
            </Button>
            <Button type="submit" disabled={!title.trim()}>
              {event ? "수정" : "추가"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
