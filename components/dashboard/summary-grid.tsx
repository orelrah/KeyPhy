import { CheckCircle2, Layers3, MessageSquareText, Radar } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { Task } from "@/types/tasks";

interface SummaryGridProps {
  tasks: Task[];
  transcriptCount: number;
  signalCount: number;
}

const summaryCards = [
  { id: "tasks", label: "Open founder tasks", icon: CheckCircle2 },
  { id: "signals", label: "Tracked signals", icon: Radar },
  { id: "transcripts", label: "Voice captures", icon: MessageSquareText },
  { id: "briefings", label: "Executive threads", icon: Layers3 },
] as const;

export function SummaryGrid({ signalCount, tasks, transcriptCount }: SummaryGridProps) {
  const openTasks = tasks.filter((task) => !task.completed).length;
  const values = {
    tasks: openTasks,
    signals: signalCount,
    transcripts: transcriptCount,
    briefings: 3,
  } as const;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {summaryCards.map((card) => {
        const Icon = card.icon;
        return (
          <Card className="p-5" key={card.id}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-[var(--text-muted)]">{card.label}</p>
                <p className="mt-3 font-heading text-3xl tracking-[-0.05em] text-[var(--text-strong)]">{values[card.id]}</p>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--text-soft)]">
                <Icon className="h-4 w-4" />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
