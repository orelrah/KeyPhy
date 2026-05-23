import { ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { OpportunityItem } from "@/types/feeds";

interface OpportunityCardProps {
  item: OpportunityItem;
}

export function OpportunityCard({ item }: OpportunityCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <Badge tone="soft">{item.type}</Badge>
        <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" />
      </div>
      <h2 className="mt-4 font-heading text-2xl tracking-[-0.04em] text-[var(--text-strong)]">{item.title}</h2>
      <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">{item.summary}</p>
      <div className="mt-5 flex items-center justify-between text-sm text-[var(--text-muted)]">
        <span>{item.deadline}</span>
        <span>{item.value}</span>
      </div>
    </Card>
  );
}
