import { TaskBoard } from "@/components/tasks/task-board";

export default function TasksPage() {
  return (
    <div className="space-y-4 lg:space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">Execution system</p>
        <h1 className="mt-2 font-heading text-4xl tracking-[-0.06em] text-[var(--text-strong)]">Task management built for a founder day</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--text-soft)]">
          This page is fully functional on the front end: add, edit, complete, prioritize, categorize, and persist tasks locally.
        </p>
      </div>
      <TaskBoard />
    </div>
  );
}
