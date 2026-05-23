import { storageKeys } from "@/lib/constants";
import { readStorage, writeStorage } from "@/services/storage/local-store";
import type { Task, TaskDraft } from "@/types/tasks";

const seededTasks: Task[] = [
  {
    id: "task-1",
    title: "Finalize founder note on FDA AI/ML design guidance",
    detail: "Tighten the strategic implication section before the morning briefing.",
    priority: "Critical",
    group: "Today",
    completed: false,
    dueLabel: "10:30 AM",
    createdAt: new Date("2026-04-18T07:00:00.000Z").toISOString(),
  },
  {
    id: "task-2",
    title: "Review structure-prediction variance on inflammation target set",
    detail: "Confirm whether the signal changes program prioritization for next week.",
    priority: "High",
    group: "This Week",
    completed: false,
    dueLabel: "Thu",
    createdAt: new Date("2026-04-17T16:00:00.000Z").toISOString(),
  },
  {
    id: "task-3",
    title: "Prepare shortlist for partnership outreach",
    detail: "Focus on teams where computational leverage is a clear differentiator.",
    priority: "Medium",
    group: "Later",
    completed: false,
    dueLabel: "Next week",
    createdAt: new Date("2026-04-16T15:00:00.000Z").toISOString(),
  },
];

export function loadTasks() {
  return readStorage(storageKeys.tasks, seededTasks);
}

export function saveTasks(tasks: Task[]) {
  writeStorage(storageKeys.tasks, tasks);
  return tasks;
}

export function createTask(draft: TaskDraft): Task {
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    completed: false,
    ...draft,
  };
}
