import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { SourceRecord } from "@/types/platform";
import type { FindingRecord } from "@/types/platform";
import type { Task } from "@/types/tasks";

interface SavedSourcesPanelProps {
  sources: SourceRecord[];
  findings: FindingRecord[];
  tasks: Task[];
}

export function SavedSourcesPanel({ sources, findings, tasks }: SavedSourcesPanelProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-[var(--text-muted)]">Pinned sources</p>
          <h2 className="mt-3 font-heading text-2xl tracking-[-0.04em] text-[var(--text-strong)]">Provenance layer</h2>
        </div>
        <Badge tone="soft">{sources.length}</Badge>
      </div>
      {sources.length === 0 ? (
        <p className="mt-5 text-sm leading-7 text-[var(--text-soft)]">Pinned source references will appear here after you pin evidence into the FDA kernel.</p>
      ) : (
        <div className="mt-5 space-y-3">
          {sources.map((source) => {
            const relatedFindings = findings.filter((finding) => finding.sourceId === source.id);
            const relatedTasks = tasks.filter((task) => task.origin?.sourceId === source.id);

            return (
              <div className="rounded-[22px] border border-white/65 bg-white/55 px-4 py-4" key={source.id}>
                <p className="text-sm font-medium text-[var(--text-strong)]">{source.title}</p>
                <p className="mt-2 text-sm text-[var(--text-soft)]">{source.sourceAuthority ?? source.publisher}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  {source.company} · {source.drug} · {source.phase ?? "Unknown phase"} · {source.announcedAt.slice(0, 10)}
                </p>
                <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  {relatedFindings.length} linked {relatedFindings.length === 1 ? "finding" : "findings"} · {relatedTasks.length} linked {relatedTasks.length === 1 ? "task" : "tasks"}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}