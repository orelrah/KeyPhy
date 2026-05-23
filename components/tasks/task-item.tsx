import { Check, PencilLine, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Task } from "@/types/tasks";

interface TaskItemProps {
  onDelete: () => void;
  onEdit: () => void;
  onToggle: () => void;
  task: Task;
}

const priorityTone = {
  Critical: "bg-[rgba(244,225,228,0.86)] text-[#7F5661]",
  High: "bg-[rgba(236,231,248,0.9)] text-[#655E82]",
  Medium: "bg-[rgba(240,238,244,0.92)] text-[#6D6A7B]",
  Low: "bg-[rgba(236,241,236,0.92)] text-[#5E7768]",
};

export function TaskItem({ onDelete, onEdit, onToggle, task }: TaskItemProps) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <button
            className={task.completed ? "mt-1 grid h-7 w-7 place-items-center rounded-full bg-[var(--accent)] text-white" : "mt-1 grid h-7 w-7 place-items-center rounded-full border border-[var(--line-strong)] bg-white/80 text-transparent"}
            onClick={onToggle}
            type="button"
          >
            <Check className="h-4 w-4" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className={task.completed ? "text-sm font-medium text-[var(--text-muted)] line-through" : "text-sm font-medium text-[var(--text-strong)]"}>
                {task.title}
              </p>
              {task.origin ? <Badge tone="soft">FDA workflow</Badge> : null}
              <span className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.2em] ${priorityTone[task.priority]}`}>
                {task.priority}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{task.detail}</p>
            {task.origin ? (
              <div className="mt-3 rounded-[18px] border border-white/70 bg-white/65 px-3 py-3">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Source context</p>
                <p className="mt-2 text-sm text-[var(--text-soft)]">
                  {task.origin.company} · {task.origin.drug} · {task.origin.indication}
                </p>
                <p className="mt-1 text-sm text-[var(--text-soft)]">{task.origin.headline}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  {task.origin.publisher} · {task.origin.phase} · {task.origin.signal ?? task.origin.outcome ?? "watch"} · {task.origin.announcedAt.slice(0, 10)}
                </p>
              </div>
            ) : null}
            <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">{task.group} . {task.dueLabel}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={onEdit} type="button" variant="ghost">
            <PencilLine className="h-4 w-4" />
          </Button>
          <Button onClick={onDelete} type="button" variant="ghost">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
