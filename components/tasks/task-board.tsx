"use client";

import { useState } from "react";

import { TaskEditor } from "@/components/tasks/task-editor";
import { TaskItem } from "@/components/tasks/task-item";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { storageKeys } from "@/lib/constants";
import { createTask, loadTasks } from "@/services/tasks/tasks-service";
import type { Task, TaskDraft, TaskGroup } from "@/types/tasks";

const groups: TaskGroup[] = ["Today", "This Week", "Later"];

export function TaskBoard() {
  const [tasks, setTasks] = useLocalStorage<Task[]>(storageKeys.tasks, loadTasks());
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const groupedTasks = groups.map((group) => ({
    group,
    items: tasks.filter((task) => task.group === group),
  }));

  const editingTask = tasks.find((task) => task.id === editingTaskId);

  const upsertTask = (draft: TaskDraft) => {
    if (editingTask) {
      setTasks((current) =>
        current.map((task) =>
          task.id === editingTask.id
            ? {
                ...task,
                ...draft,
              }
            : task,
        ),
      );
      setEditingTaskId(null);
      return;
    }

    setTasks((current) => [createTask(draft), ...current]);
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[380px_minmax(0,1fr)]">
      <TaskEditor initialTask={editingTask} onCancel={() => setEditingTaskId(null)} onSave={upsertTask} />
      <div className="space-y-4">
        {groupedTasks.map(({ group, items }) => (
          <Card className="p-5" key={group}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">{group}</p>
                <h3 className="mt-2 font-heading text-2xl tracking-[-0.04em] text-[var(--text-strong)]">{group} queue</h3>
              </div>
              <Badge tone="soft">{items.length} tasks</Badge>
            </div>
            <div className="space-y-3">
              {items.length ? (
                items.map((task) => (
                  <TaskItem
                    key={task.id}
                    onDelete={() => setTasks((current) => current.filter((item) => item.id !== task.id))}
                    onEdit={() => setEditingTaskId(task.id)}
                    onToggle={() =>
                      setTasks((current) =>
                        current.map((item) =>
                          item.id === task.id ? { ...item, completed: !item.completed } : item,
                        ),
                      )
                    }
                    task={task}
                  />
                ))
              ) : (
                <div className="rounded-[24px] border border-dashed border-[var(--line-strong)] bg-white/35 p-8 text-sm text-[var(--text-muted)]">
                  No tasks in this group yet.
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
