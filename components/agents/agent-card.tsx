import { Activity, ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { AgentCardData } from "@/types/feeds";

interface AgentCardProps {
  agent: AgentCardData;
}

export function AgentCard({ agent }: AgentCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Badge tone="soft">{agent.status}</Badge>
          <h2 className="mt-4 font-heading text-2xl tracking-[-0.04em] text-[var(--text-strong)]">{agent.name}</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--text-soft)]">{agent.purpose}</p>
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent-soft)] text-[var(--text-soft)]">
          <Activity className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-5 rounded-[24px] border border-white/65 bg-white/65 p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Latest insight</p>
        <p className="mt-3 text-sm leading-6 text-[var(--text-soft)]">{agent.latestInsight}</p>
      </div>
      <button className="mt-5 inline-flex items-center gap-2 text-sm text-[var(--text-soft)]" type="button">
        Open future agent surface
        <ArrowUpRight className="h-4 w-4" />
      </button>
    </Card>
  );
}
