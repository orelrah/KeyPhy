"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCcw } from "lucide-react";

import { ClinicalResultsPanel } from "@/components/departments/fda/clinical-results-panel";
import { RegulatoryPathwayPanel } from "@/components/departments/fda/regulatory-pathway-panel";
import { SavedFindingsPanel } from "@/components/departments/fda/saved-findings-panel";
import { SavedSourcesPanel } from "@/components/departments/fda/saved-sources-panel";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { createFdaFollowUpTask, getFdaWorkspaceSnapshot, pinFdaSource, promoteFdaFindingById, runFdaWorkspaceRefresh } from "@/services/fda/fda-application-service";
import type { FollowUpTaskSuggestion } from "@/types/fda";
import type { FdaWorkspaceSnapshot } from "@/types/fda-workspace";
import type { FindingDraft, SourceRecord } from "@/types/platform";

export function FdaWorkspace() {
  const [workspace, setWorkspace] = useState<FdaWorkspaceSnapshot | null>(null);
  const [isRunning, setIsRunning] = useState(true);
  const [workflowError, setWorkflowError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const hydrateWorkspace = () => {
    const result = getFdaWorkspaceSnapshot();

    if (result.ok) {
      setWorkspace(result.data);
    }
  };

  const executeWorkflow = () => {
    setIsRunning(true);
    setWorkflowError(null);

    startTransition(() => {
      void runFdaWorkspaceRefresh().then((result) => {
        if (!result.ok) {
          setWorkflowError(result.error);
          setIsRunning(false);
          return;
        }

        setWorkspace(result.data);
        setIsRunning(false);
      });
    });
  };

  useEffect(() => {
    hydrateWorkspace();
    executeWorkflow();
  }, []);

  const linkedTasks = useMemo(
    () => workspace?.linkedTasks ?? [],
    [workspace],
  );

  const savedSourceIds = useMemo(() => new Set((workspace?.pinnedSources ?? []).map((source) => source.id)), [workspace]);
  const savedFindingIds = useMemo(() => new Set((workspace?.promotedFindings ?? []).map((finding) => finding.id)), [workspace]);
  const createdTaskRecordIds = useMemo(
    () => new Set(linkedTasks.flatMap((task) => (task.origin ? [task.origin.recordId] : []))),
    [linkedTasks],
  );

  const handlePinSource = (source: SourceRecord) => {
    setActionError(null);
    const result = pinFdaSource(source.id);

    if (!result.ok) {
      setActionMessage(null);
      setActionError(result.error);
      return;
    }

    setWorkspace(result.data);
    setActionMessage(`${source.company} source pinned inside the FDA provenance layer.`);
  };

  const handlePromoteFinding = (finding: FindingDraft) => {
    setActionError(null);
    const result = promoteFdaFindingById(finding.id);

    if (!result.ok) {
      setActionMessage(null);
      setActionError(result.error);
      return;
    }

    setWorkspace(result.data);
    setActionMessage(`Finding promoted into the FDA insight layer without collapsing ambiguity or provenance.`);
  };

  const handleCreateTask = (suggestion: FollowUpTaskSuggestion) => {
    setActionError(null);
    const result = createFdaFollowUpTask(suggestion);

    if (!result.ok) {
      setActionMessage(null);
      setActionError(result.error);
      return;
    }

    setWorkspace(result.data);
    setActionMessage(`Follow-up task created through the explicit FDA task bridge.`);
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      <Card className="relative overflow-hidden p-8 lg:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_14%,rgba(255,255,255,0.84),transparent_28%),radial-gradient(circle_at_88%_20%,rgba(217,215,221,0.42),transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.34),rgba(217,215,221,0.08))]" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <Badge tone="soft">FDA department</Badge>
            <h1 className="mt-5 font-heading text-4xl tracking-[-0.06em] text-[var(--text-strong)] lg:text-6xl">
              FDA intelligence behind one disciplined application boundary.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[var(--text-soft)] lg:text-lg">
              Clinical trial results now persist through raw sources, evidence fragments, normalized records, findings, and open questions. Regulatory pathway mapping is also present as a shallow but real staged workflow.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/72 px-5 py-3 text-sm text-[var(--text-soft)] transition hover:bg-white/86"
              onClick={executeWorkflow}
              type="button"
            >
              <RefreshCcw className="h-4 w-4" />
              Refresh run
            </button>
            <Link
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-[var(--text-strong)] shadow-[0_16px_28px_rgba(166,163,176,0.16)] transition hover:bg-[var(--accent-strong)]"
              href="/agents"
            >
              Back to agents
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="relative mt-8 flex flex-wrap gap-3 text-sm text-[var(--text-soft)]">
          <span className="rounded-full border border-white/65 bg-white/68 px-4 py-2">{workspace?.pinnedSources.length ?? 0} pinned sources</span>
          <span className="rounded-full border border-white/65 bg-white/68 px-4 py-2">{workspace?.promotedFindings.length ?? 0} promoted findings</span>
          <span className="rounded-full border border-white/65 bg-white/68 px-4 py-2">{workspace?.metrics.canonicalProgramCount ?? 0} canonical programs</span>
          <span className="rounded-full border border-white/65 bg-white/68 px-4 py-2">{workspace?.metrics.openQuestionCount ?? 0} open questions</span>
          <span className="rounded-full border border-white/65 bg-white/68 px-4 py-2">{workspace?.metrics.pathwayStageCount ?? 0} pathway stages</span>
          <span className="rounded-full border border-white/65 bg-white/68 px-4 py-2">{workspace?.runHistoryCount ?? 0} local workflow runs</span>
        </div>
      </Card>

      {workflowError ? <Card className="border-[rgba(172,129,139,0.28)] bg-[rgba(255,247,250,0.72)] p-5 text-sm text-[#83626E]">{workflowError}</Card> : null}
      {actionError ? <Card className="border-[rgba(172,129,139,0.28)] bg-[rgba(255,247,250,0.72)] p-5 text-sm text-[#83626E]">{actionError}</Card> : null}
      {actionMessage ? <Card className="p-5 text-sm text-[var(--text-soft)]">{actionMessage}</Card> : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <div className="space-y-6">
          <Card className="p-7 lg:p-8">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--text-muted)]">Workflow summary</p>
            <h2 className="mt-3 font-heading text-3xl tracking-[-0.05em] text-[var(--text-strong)]">
              {isRunning ? "Preparing FDA workspace refresh..." : workspace?.summary.title ?? "FDA workflow unavailable"}
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--text-soft)]">{workspace?.summary.overview ?? "The workspace will refresh staged FDA sources through the new application boundary."}</p>
            {workspace?.summary.keyPoints?.length ? (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Key points</p>
                  <div className="mt-3 space-y-2 text-sm leading-6 text-[var(--text-soft)]">
                    {workspace.summary.keyPoints.map((point) => (
                      <p key={point}>{point}</p>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Implications</p>
                  <div className="mt-3 space-y-2 text-sm leading-6 text-[var(--text-soft)]">
                    {workspace.summary.implications.map((point) => (
                      <p key={point}>{point}</p>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
              {workspace?.metrics ? (
                <div className="mt-6 grid gap-3 md:grid-cols-3">
                  <div className="rounded-[22px] border border-white/65 bg-white/55 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Programs</p>
                    <p className="mt-2 text-2xl font-heading text-[var(--text-strong)]">{workspace.metrics.canonicalProgramCount}</p>
                    <p className="mt-1 text-sm text-[var(--text-soft)]">Canonical program identities assembled for slice 1.</p>
                  </div>
                  <div className="rounded-[22px] border border-white/65 bg-white/55 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Evidence</p>
                    <p className="mt-2 text-2xl font-heading text-[var(--text-strong)]">{workspace.metrics.evidenceFragmentCount}</p>
                    <p className="mt-1 text-sm text-[var(--text-soft)]">Explicit evidence fragments preserve the source chain end-to-end.</p>
                  </div>
                  <div className="rounded-[22px] border border-white/65 bg-white/55 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Verification</p>
                    <p className="mt-2 text-2xl font-heading text-[var(--text-strong)]">{workspace.metrics.verificationDecisionCount}</p>
                    <p className="mt-1 text-sm text-[var(--text-soft)]">Verification decisions stay explicit instead of implying settled authority.</p>
                  </div>
                </div>
              ) : null}
            {workspace?.warnings.length ? (
              <div className="mt-6 rounded-[24px] border border-white/65 bg-white/55 px-5 py-4 text-sm leading-6 text-[var(--text-soft)]">
                {workspace.warnings.map((warning) => (
                  <p key={warning}>{warning}</p>
                ))}
              </div>
            ) : null}
          </Card>

          <ClinicalResultsPanel
            createdTaskRecordIds={createdTaskRecordIds}
            onCreateTask={handleCreateTask}
            onPromoteFinding={handlePromoteFinding}
            onSaveSource={handlePinSource}
            records={workspace?.clinical.records ?? []}
            savedFindingIds={savedFindingIds}
            savedSourceIds={savedSourceIds}
            sourceRefs={workspace?.clinical.sourceRefs ?? []}
            suggestedFindings={workspace?.clinical.suggestedFindings ?? []}
            suggestedTasks={workspace?.clinical.suggestedTasks ?? []}
          />

          <RegulatoryPathwayPanel pathways={workspace?.pathway.pathways ?? []} />
        </div>

        <div className="space-y-6">
          <SavedSourcesPanel findings={workspace?.promotedFindings ?? []} sources={workspace?.pinnedSources ?? []} tasks={linkedTasks} />
          <SavedFindingsPanel findings={workspace?.promotedFindings ?? []} openQuestionCount={workspace?.metrics.openQuestionCount ?? 0} tasks={linkedTasks} />
        </div>
      </div>
    </div>
  );
}