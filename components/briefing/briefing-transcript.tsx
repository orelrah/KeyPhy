import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { BriefingSection } from "@/types/feeds";

interface BriefingTranscriptProps {
  sections: BriefingSection[];
}

export function BriefingTranscript({ sections }: BriefingTranscriptProps) {
  return (
    <div className="grid gap-4 xl:grid-cols-3">
      {sections.map((section) => (
        <Card className="p-5" key={section.id}>
          <Badge tone="soft">{section.label}</Badge>
          <p className="mt-5 text-sm leading-7 text-[var(--text-soft)]">{section.body}</p>
          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">{section.sourceTag}</p>
        </Card>
      ))}
    </div>
  );
}
