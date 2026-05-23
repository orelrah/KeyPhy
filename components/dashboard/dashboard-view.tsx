"use client";

import Link from "next/link";

import { DailyPriorities } from "@/components/dashboard/daily-priorities";
import { AssistantPanel } from "@/components/dashboard/assistant-panel";
import { FounderHero } from "@/components/dashboard/founder-hero";
import { Card } from "@/components/ui/card";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { storageKeys } from "@/lib/constants";
import { loadTasks } from "@/services/tasks/tasks-service";
import type { TranscriptEntry } from "@/types/assistant";
import type { Task } from "@/types/tasks";

export function DashboardView() {
  const [tasks] = useLocalStorage<Task[]>(storageKeys.tasks, loadTasks());
  const [transcripts] = useLocalStorage<TranscriptEntry[]>(storageKeys.transcripts, []);
  const openTasks = tasks.filter((task) => !task.completed);

  return (
    <div className="space-y-12 lg:space-y-16">
      <FounderHero />
      <AssistantPanel />
      <div className="grid gap-6 xl:grid-cols-[minmax(320px,420px)_minmax(0,1fr)]">
        <DailyPriorities />
        <Card className="p-7 lg:p-8">
          <div>
            <p className="text-xs uppercase tracking-[0.34em] text-[var(--text-muted)]">Progressive reveal</p>
            <h2 className="mt-3 font-heading text-3xl tracking-[-0.05em] text-[var(--text-strong)]">Deeper workflows stay one quiet step away.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--text-soft)]">
              Research, tasks, and knowledge stay accessible without competing with the assistant. The homepage should stage them as the next place to go, not as equal-priority tiles.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Link className="rounded-[24px] border border-white/65 bg-white/60 px-5 py-5 transition hover:bg-white/76" href="/tasks">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Tasks</p>
              <p className="mt-3 font-heading text-2xl tracking-[-0.05em] text-[var(--text-strong)]">{openTasks.length} open</p>
              <p className="mt-2 text-sm text-[var(--text-soft)]">Turn notes into execution without keeping them on the homepage.</p>
            </Link>
            <Link className="rounded-[24px] border border-white/65 bg-white/60 px-5 py-5 transition hover:bg-white/76" href="/research">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Research</p>
              <p className="mt-3 font-heading text-2xl tracking-[-0.05em] text-[var(--text-strong)]">Signal view</p>
              <p className="mt-2 text-sm text-[var(--text-soft)]">Open deeper scientific context only when you need to inspect it.</p>
            </Link>
            <Link className="rounded-[24px] border border-white/65 bg-white/60 px-5 py-5 transition hover:bg-white/76" href="/knowledge">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Knowledge</p>
              <p className="mt-3 font-heading text-2xl tracking-[-0.05em] text-[var(--text-strong)]">{transcripts.length} refs</p>
              <p className="mt-2 text-sm text-[var(--text-soft)]">Capture transcript context and keep it available off the main surface.</p>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
