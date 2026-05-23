import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ResearchItem } from "@/types/feeds";

interface ResearchFeedProps {
  items: ResearchItem[];
}

export function ResearchFeed({ items }: ResearchFeedProps) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <Card className="p-5" key={item.id}>
          <div className="flex flex-wrap items-center gap-2">
            {item.tags.map((tag) => (
              <Badge key={tag} tone="soft">
                {tag}
              </Badge>
            ))}
          </div>
          <h2 className="mt-4 font-heading text-2xl tracking-[-0.04em] text-[var(--text-strong)]">{item.title}</h2>
          <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">{item.summary}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
            <span>{item.source}</span>
            <span>{item.dateLabel}</span>
          </div>
        </Card>
      ))}
    </div>
  );
}
