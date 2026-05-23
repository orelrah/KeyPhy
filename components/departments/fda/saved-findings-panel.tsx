import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { FindingRecord } from "@/types/platform";
import type { Task } from "@/types/tasks";

function verificationTone(status: FindingRecord["verificationStatus"]) {
  if (status === "supported") {
    return "success" as const;
  }

  return "soft" as const;
}

interface SavedFindingsPanelProps {
  findings: FindingRecord[];
  openQuestionCount: number;
  tasks: Task[];
}

export function SavedFindingsPanel({ findings, openQuestionCount, tasks }: SavedFindingsPanelProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-[var(--text-muted)]">Promoted findings</p>
          <h2 className="mt-3 font-heading text-2xl tracking-[-0.04em] text-[var(--text-strong)]">Traceable insight layer</h2>
        </div>
        <Badge tone="soft">{findings.length}</Badge>
      </div>
      <p className="mt-4 text-sm leading-7 text-[var(--text-soft)]">
        The FDA kernel currently carries {openQuestionCount} open questions across {tasks.length} linked follow-up tasks.
      </p>
      {findings.length === 0 ? (
        <p className="mt-5 text-sm leading-7 text-[var(--text-soft)]">Saved findings will collect here once you retain an interpreted evidence signal.</p>
      ) : (
        <div className="mt-5 space-y-3">
          {findings.map((finding) => {
            const relatedTasks = tasks.filter((task) => task.origin?.recordId === finding.recordId);

            return (
              <div className="rounded-[22px] border border-white/65 bg-white/55 px-4 py-4" key={finding.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-[var(--text-strong)]">{finding.title}</p>
                  <Badge tone="success">promoted</Badge>
                  <Badge tone="soft">{finding.relevance}</Badge>
                  {finding.confidence ? <Badge tone="soft">{finding.confidence}</Badge> : null}
                  {finding.verificationStatus ? <Badge tone={verificationTone(finding.verificationStatus)}>{finding.verificationStatus}</Badge> : null}
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{finding.insight}</p>
                {finding.verificationRationale ? <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{finding.verificationRationale}</p> : null}
                {finding.ambiguityNotes?.length || finding.weakInferenceNote ? (
                  <div className="mt-3 space-y-2 text-sm leading-6 text-[var(--text-soft)]">
                    {finding.ambiguityNotes?.slice(0, 2).map((note) => <p key={note}>{note}</p>)}
                    {finding.weakInferenceNote ? <p>{finding.weakInferenceNote}</p> : null}
                  </div>
                ) : null}
                {finding.sourceTitle || finding.sourceAuthority ? (
                  <div className="mt-3 rounded-[18px] border border-white/65 bg-white/45 px-4 py-3 text-sm text-[var(--text-soft)]">
                    <p>
                      Source-backed limit: retained insight still traces to {finding.sourceTitle ?? "source record"}
                      {finding.sourceAuthority ? ` via ${finding.sourceAuthority}` : ""}.
                    </p>
                    {finding.sourceUrl ? (
                      <a className="mt-2 inline-flex text-sm underline decoration-[var(--line-strong)] underline-offset-4" href={finding.sourceUrl} rel="noreferrer" target="_blank">
                        Open source-backed reference
                      </a>
                    ) : null}
                  </div>
                ) : null}
                <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  {finding.type.replace(/-/g, " ")} · {finding.signal ?? "watch"} · {relatedTasks.length} linked {relatedTasks.length === 1 ? "task" : "tasks"}
                </p>
                {relatedTasks.length ? (
                  <div className="mt-3 space-y-2">
                    {relatedTasks.map((task) => (
                      <p className="text-sm text-[var(--text-soft)]" key={task.id}>
                        {task.title}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}