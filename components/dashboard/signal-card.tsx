import { ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { SignalItem } from "@/types/feeds";

interface SignalCardProps {
  signal: SignalItem;
}

export function SignalCard({ signal }: SignalCardProps) {
  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <Badge tone="soft">{signal.category}</Badge>
        <span className="text-xs text-[var(--text-muted)]">{signal.timeLabel}</span>
      </div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-strong)]">{signal.title}</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{signal.summary}</p>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">{signal.source}</p>
        </div>
        <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
      </div>
    </Card>
  );
}
