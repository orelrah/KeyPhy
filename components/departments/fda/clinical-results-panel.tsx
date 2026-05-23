import { ArrowUpRight, BookmarkPlus, CheckCircle2, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ClinicalTrialResultRecord, FollowUpTaskSuggestion } from "@/types/fda";
import type { FindingDraft, SourceRecord } from "@/types/platform";

function verificationTone(status: ClinicalTrialResultRecord["verificationStatus"]) {
  if (status === "supported") {
    return "success" as const;
  }

  return "soft" as const;
}

interface ClinicalResultsPanelProps {
  records: ClinicalTrialResultRecord[];
  sourceRefs: SourceRecord[];
  suggestedFindings: FindingDraft[];
  suggestedTasks: FollowUpTaskSuggestion[];
  savedSourceIds: Set<string>;
  savedFindingIds: Set<string>;
  createdTaskRecordIds: Set<string>;
  onSaveSource: (source: SourceRecord) => void;
  onPromoteFinding: (finding: FindingDraft) => void;
  onCreateTask: (task: FollowUpTaskSuggestion) => void;
}

function outcomeTone(outcome: ClinicalTrialResultRecord["outcome"]) {
  if (outcome === "positive") {
    return "bg-[rgba(222,239,228,0.85)] text-[#4E6A5D]";
  }

  if (outcome === "negative") {
    return "bg-[rgba(236,225,228,0.88)] text-[#83626E]";
  }

  return "bg-white/75 text-[var(--text-soft)] ring-1 ring-[var(--line)]";
}

export function ClinicalResultsPanel({
  records,
  sourceRefs,
  suggestedFindings,
  suggestedTasks,
  savedSourceIds,
  savedFindingIds,
  createdTaskRecordIds,
  onSaveSource,
  onPromoteFinding,
  onCreateTask,
}: ClinicalResultsPanelProps) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-white/60 px-7 py-6">
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--text-muted)]">Clinical trial stream</p>
        <h2 className="mt-3 font-heading text-3xl tracking-[-0.05em] text-[var(--text-strong)]">Canonical programs, not isolated feed items.</h2>
      </div>
      {records.length === 0 ? (
        <div className="px-7 py-8 text-sm leading-7 text-[var(--text-soft)]">No FDA clinical trial records are available yet.</div>
      ) : (
        <div className="divide-y divide-white/60">
          {records.map((record) => {
            const source = sourceRefs.find((item) => item.id === record.sourceId);
            const finding = suggestedFindings.find((item) => item.recordId === record.id);
            const task = suggestedTasks.find((item) => item.recordId === record.id);

            return (
              <div className="px-7 py-6" key={record.id}>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs uppercase tracking-[0.18em] ${outcomeTone(record.outcome)}`}>
                    {record.outcome}
                  </span>
                  <Badge tone="soft">{record.phase}</Badge>
                  <Badge tone="soft">{record.signal}</Badge>
                  {source ? <Badge tone={source.sourceType === "live" ? "success" : "soft"}>{source.sourceType}</Badge> : null}
                  <Badge tone={record.findingStatus === "promoted" ? "success" : "soft"}>{record.findingStatus}</Badge>
                  <Badge tone={verificationTone(record.verificationStatus)}>{record.verificationStatus}</Badge>
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">{record.announcedAt.slice(0, 10)}</p>
                </div>
                <h3 className="mt-4 font-heading text-2xl tracking-[-0.04em] text-[var(--text-strong)]">{record.headline}</h3>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--text-soft)]">{record.summary}</p>
                <p className="mt-3 text-sm text-[var(--text-soft)]">
                  Program confidence: {record.confidence}. Verification: {record.verificationStatus}. Source authority: {record.sourceAuthority}. Next question: {record.questions[0]}
                </p>
                {record.verificationRationale ? <p className="mt-2 text-sm leading-6 text-[var(--text-soft)]">{record.verificationRationale}</p> : null}
                <div className="mt-3 space-y-2 text-sm leading-6 text-[var(--text-soft)]">
                  {record.ambiguity.map((note) => (
                    <p key={note}>{note}</p>
                  ))}
                  {record.weakInferenceNote ? <p>{record.weakInferenceNote}</p> : null}
                </div>
                <div className="mt-3 rounded-[18px] border border-white/65 bg-white/45 px-4 py-3 text-sm text-[var(--text-soft)]">
                  <p>Traceability: {source?.sourceType === "live" ? "live public source" : "staged source"} via {record.sourceTitle} from {record.sourceAuthority}.</p>
                  {record.sourceUrl ? (
                    <a className="mt-2 inline-flex text-sm underline decoration-[var(--line-strong)] underline-offset-4" href={record.sourceUrl} rel="noreferrer" target="_blank">
                      Open source-backed reference
                    </a>
                  ) : null}
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  <span>{record.company}</span>
                  <span>{record.drug}</span>
                  <span>{record.indication}</span>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  {source ? (
                    <button
                      className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-sm text-[var(--text-soft)] transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={savedSourceIds.has(source.id)}
                      onClick={() => onSaveSource(source)}
                      type="button"
                    >
                      {savedSourceIds.has(source.id) ? <CheckCircle2 className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
                      {savedSourceIds.has(source.id) ? "Source pinned" : "Pin source"}
                    </button>
                  ) : null}
                  {finding ? (
                    <button
                      className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-sm text-[var(--text-soft)] transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={savedFindingIds.has(finding.id)}
                      onClick={() => onPromoteFinding(finding)}
                      type="button"
                    >
                      {savedFindingIds.has(finding.id) ? <CheckCircle2 className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                      {savedFindingIds.has(finding.id) ? "Finding promoted" : "Promote finding"}
                    </button>
                  ) : null}
                  {task ? (
                    <button
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-[var(--text-strong)] shadow-[0_12px_24px_rgba(166,163,176,0.14)] transition hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={createdTaskRecordIds.has(task.recordId)}
                      onClick={() => onCreateTask(task)}
                      type="button"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                      {createdTaskRecordIds.has(task.recordId) ? "Task created" : "Create follow-up task"}
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}