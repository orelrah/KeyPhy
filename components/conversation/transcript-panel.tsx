import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { TranscriptEntry } from "@/types/assistant";

interface TranscriptPanelProps {
  currentTranscript: string;
  entries: TranscriptEntry[];
}

export function TranscriptPanel({ currentTranscript, entries }: TranscriptPanelProps) {
  return (
    <Card className="h-full p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--text-muted)]">Transcript log</p>
          <h3 className="mt-2 font-heading text-xl tracking-[-0.04em] text-[var(--text-strong)]">Voice capture history</h3>
        </div>
        <Badge tone="soft">{entries.length} entries</Badge>
      </div>
      <div className="space-y-3">
        {currentTranscript ? (
          <div className="rounded-[22px] border border-dashed border-[var(--line-strong)] bg-white/45 p-4 text-sm leading-6 text-[var(--text-soft)]">
            {currentTranscript}
          </div>
        ) : null}
        {entries.slice().reverse().map((entry) => (
          <div className="rounded-[22px] border border-white/60 bg-white/70 p-4" key={entry.id}>
            <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
              <span>{entry.source}</span>
              <span>{new Date(entry.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
            </div>
            <p className="text-sm leading-6 text-[var(--text-soft)]">{entry.text}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
