"use client";

import { useState } from "react";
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
import { Pencil, Trash2, Plus, Check } from "lucide-react";
import type { Category } from "@/types/calendar";
import { CATEGORY_COLORS } from "@/types/calendar";
import { cn } from "@/lib/utils";

interface CategoryManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  onAdd: (cat: Omit<Category, "id">) => void;
  onUpdate: (id: string, updates: Partial<Category>) => void;
  onDelete: (id: string) => void;
}

export function CategoryManager({
  open,
  onOpenChange,
  categories,
  onAdd,
  onUpdate,
  onDelete,
}: CategoryManagerProps) {
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(CATEGORY_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("");

  const handleAdd = () => {
    if (!newName.trim()) return;
    onAdd({ name: newName.trim(), color: newColor });
    setNewName("");
    setNewColor(CATEGORY_COLORS[Math.floor(Math.random() * CATEGORY_COLORS.length)]);
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditColor(cat.color);
  };

  const saveEdit = () => {
    if (editingId && editName.trim()) {
      onUpdate(editingId, { name: editName.trim(), color: editColor });
      setEditingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>카테고리 관리</DialogTitle>
          <DialogDescription>카테고리를 추가하거나 수정할 수 있습니다.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Existing categories */}
          <div className="space-y-2 max-h-[240px] overflow-y-auto scrollbar-thin">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center gap-2 p-2 rounded-xl bg-gray-50 group"
              >
                {editingId === cat.id ? (
                  <>
                    <div className="flex flex-wrap gap-1 mb-1">
                      {CATEGORY_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setEditColor(c)}
                          className={cn(
                            "w-5 h-5 rounded-full transition-transform",
                            editColor === c && "ring-2 ring-offset-1 ring-gray-400 scale-110"
                          )}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-8 text-sm flex-1"
                      onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                    />
                    <Button size="icon-sm" variant="ghost" onClick={saveEdit}>
                      <Check className="w-3.5 h-3.5 text-green-500" />
                    </Button>
                  </>
                ) : (
                  <>
                    <span
                      className="w-4 h-4 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-sm font-medium flex-1 text-gray-700">
                      {cat.name}
                    </span>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => startEdit(cat)}
                    >
                      <Pencil className="w-3.5 h-3.5 text-gray-400" />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => onDelete(cat.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                    </Button>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* Add new category */}
          <div className="border-t border-gray-100 pt-4 space-y-3">
            <Label className="text-xs text-gray-500">새 카테고리 추가</Label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNewColor(c)}
                  className={cn(
                    "w-6 h-6 rounded-full transition-transform hover:scale-110",
                    newColor === c && "ring-2 ring-offset-2 ring-gray-400 scale-110"
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="카테고리 이름"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                className="flex-1"
              />
              <Button onClick={handleAdd} disabled={!newName.trim()} size="icon">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
