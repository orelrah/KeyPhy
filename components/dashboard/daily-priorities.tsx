"use client";

import { ArrowDown, ArrowUp, PencilLine } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { defaultPriorities, storageKeys } from "@/lib/constants";
import type { PriorityItem } from "@/types/app";

function movePriority(items: PriorityItem[], index: number, direction: -1 | 1) {
  const targetIndex = index + direction;

  if (targetIndex < 0 || targetIndex >= items.length) {
    return items;
  }

  const nextItems = [...items];
  const [item] = nextItems.splice(index, 1);
  nextItems.splice(targetIndex, 0, item);
  return nextItems;
}

export function DailyPriorities() {
  const [priorities, setPriorities] = useLocalStorage(storageKeys.priorities, defaultPriorities);
  const [editingId, setEditingId] = useState<string | null>(null);

  const updatePriority = (id: string, changes: Partial<PriorityItem>) => {
    setPriorities((current) =>
      current.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );
  };

  return (
    <Card className="h-full">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-[var(--text-muted)]">Today&apos;s priorities</p>
          <h2 className="mt-2 font-heading text-2xl tracking-[-0.05em] text-[var(--text-strong)]">Keep the founder day narrow</h2>
        </div>
        <Badge tone="soft">Editable</Badge>
      </div>
      <div className="space-y-4">
        {priorities.map((item, index) => {
          const editing = editingId === item.id;

          return (
            <div className="group rounded-[24px] border border-white/65 bg-white/60 p-4" key={item.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-[var(--text-soft)]">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <div className="space-y-2">
                    {editing ? (
                      <div className="space-y-2">
                        <Input value={item.title} onChange={(event) => updatePriority(item.id, { title: event.target.value })} />
                        <div className="grid gap-2 sm:grid-cols-2">
                          <Input value={item.owner} onChange={(event) => updatePriority(item.id, { owner: event.target.value })} />
                          <Input value={item.dueLabel} onChange={(event) => updatePriority(item.id, { dueLabel: event.target.value })} />
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm leading-6 text-[var(--text-strong)]">{item.title}</p>
                        <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
                          {item.owner} . {item.dueLabel}
                        </p>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  {editing ? (
                    <>
                      <button className="grid h-9 w-9 place-items-center rounded-full bg-white/80 text-[var(--text-soft)]" onClick={() => setPriorities((current) => movePriority(current, index, -1))} type="button">
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button className="grid h-9 w-9 place-items-center rounded-full bg-white/80 text-[var(--text-soft)]" onClick={() => setPriorities((current) => movePriority(current, index, 1))} type="button">
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </>
                  ) : null}
                  <button className={editing ? "grid h-9 w-9 place-items-center rounded-full bg-white/80 text-[var(--text-soft)]" : "grid h-9 w-9 place-items-center rounded-full bg-white/80 text-[var(--text-soft)] opacity-65 transition group-hover:opacity-100"} onClick={() => setEditingId(editing ? null : item.id)} type="button">
                    <PencilLine className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-5 flex justify-end">
        <Button onClick={() => setPriorities((current) => [...current, { id: crypto.randomUUID(), title: "New founder priority", owner: "Orel", dueLabel: "End of day" }])} variant="ghost">
          Add priority
        </Button>
      </div>
    </Card>
  );
}
