import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { KnowledgeNote } from "@/types/feeds";

interface KnowledgeNoteCardProps {
  note: KnowledgeNote;
}

export function KnowledgeNoteCard({ note }: KnowledgeNoteCardProps) {
  return (
    <Card className="p-5">
      <Badge tone="soft">{note.tag}</Badge>
      <h2 className="mt-4 font-heading text-2xl tracking-[-0.04em] text-[var(--text-strong)]">{note.title}</h2>
      <p className="mt-3 text-sm leading-7 text-[var(--text-soft)]">{note.excerpt}</p>
      <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">{note.updatedAt}</p>
    </Card>
  );
}
