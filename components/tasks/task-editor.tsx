"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Task, TaskDraft, TaskGroup, TaskPriority } from "@/types/tasks";

interface TaskEditorProps {
  initialTask?: Task;
  onCancel?: () => void;
  onSave: (draft: TaskDraft) => void;
}

const groups: TaskGroup[] = ["Today", "This Week", "Later"];
const priorities: TaskPriority[] = ["Critical", "High", "Medium", "Low"];

export function TaskEditor({ initialTask, onCancel, onSave }: TaskEditorProps) {
  const [draft, setDraft] = useState<TaskDraft>({
    title: initialTask?.title ?? "",
    detail: initialTask?.detail ?? "",
    priority: initialTask?.priority ?? "High",
    group: initialTask?.group ?? "Today",
    dueLabel: initialTask?.dueLabel ?? "Today",
    origin: initialTask?.origin,
  });

  return (
    <Card className="p-5">
      <div className="mb-4">
        <p className="text-sm uppercase tracking-[0.3em] text-[var(--text-muted)]">Task editor</p>
        <h3 className="mt-2 font-heading text-2xl tracking-[-0.04em] text-[var(--text-strong)]">
          {initialTask ? "Refine task" : "Add task"}
        </h3>
      </div>
      <div className="space-y-3">
        <Input placeholder="Task title" value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} />
        <Textarea placeholder="Context or execution note" value={draft.detail} onChange={(event) => setDraft((current) => ({ ...current, detail: event.target.value }))} />
        <div className="grid gap-3 md:grid-cols-3">
          <label className="space-y-2 text-sm text-[var(--text-soft)]">
            <span>Priority</span>
            <select className="h-12 w-full rounded-2xl border border-white/70 bg-white/80 px-4 text-sm text-[var(--text-strong)]" value={draft.priority} onChange={(event) => setDraft((current) => ({ ...current, priority: event.target.value as TaskPriority }))}>
              {priorities.map((priority) => (
                <option key={priority}>{priority}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm text-[var(--text-soft)]">
            <span>Group</span>
            <select className="h-12 w-full rounded-2xl border border-white/70 bg-white/80 px-4 text-sm text-[var(--text-strong)]" value={draft.group} onChange={(event) => setDraft((current) => ({ ...current, group: event.target.value as TaskGroup }))}>
              {groups.map((group) => (
                <option key={group}>{group}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm text-[var(--text-soft)]">
            <span>Due label</span>
            <Input value={draft.dueLabel} onChange={(event) => setDraft((current) => ({ ...current, dueLabel: event.target.value }))} />
          </label>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-3">
        {onCancel ? (
          <Button onClick={onCancel} type="button" variant="ghost">
            Cancel
          </Button>
        ) : null}
        <Button
          onClick={() => {
            if (!draft.title.trim()) {
              return;
            }

            onSave({
              ...draft,
              title: draft.title.trim(),
              detail: draft.detail.trim(),
            });
          }}
          type="button"
        >
          Save task
        </Button>
      </div>
    </Card>
  );
}
