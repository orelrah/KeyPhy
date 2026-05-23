import { createFdaFollowUpTask, pinFdaSource, promoteFdaFindingById, runFdaWorkspaceRefresh } from "@/services/fda/fda-application-service";
import type { ClinicalTrialResultRecord, FollowUpTaskSuggestion } from "@/types/fda";
import type { DepartmentMemoryEntry, FindingDraft, FindingRecord, OrchestratorRequest, OrchestratorRun, ServiceResult, SourceRecord } from "@/types/platform";
import type { Task } from "@/types/tasks";

export async function runOrchestratorWorkflow(request: OrchestratorRequest): Promise<ServiceResult<OrchestratorRun>> {
  if (request.departmentId !== "fda" || request.workflowId !== "clinical-trial-results") {
    return { ok: false, error: "Invalid FDA clinical workflow request." };
  }

  const snapshot = await runFdaWorkspaceRefresh();

  if (!snapshot.ok) {
    return { ok: false, error: snapshot.error };
  }

  return {
    ok: true,
    data: {
      id: crypto.randomUUID(),
      sessionId: `session-${request.departmentId}`,
      departmentId: request.departmentId,
      workflowId: request.workflowId,
      status: "completed",
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      request,
      output: {
        summary: snapshot.data.clinical.summary,
        records: snapshot.data.clinical.records,
        sourceRefs: snapshot.data.clinical.sourceRefs,
        suggestedFindings: snapshot.data.clinical.suggestedFindings,
        suggestedTasks: snapshot.data.clinical.suggestedTasks,
        kernel: {
          metrics: {
            sourceCount: snapshot.data.clinical.sourceRefs.length,
            recordCount: snapshot.data.clinical.records.length,
            findingCount: snapshot.data.clinical.suggestedFindings.length,
            programCount: snapshot.data.metrics.canonicalProgramCount,
            evidenceCount: snapshot.data.metrics.evidenceFragmentCount,
          },
        },
        warnings: snapshot.data.clinical.warnings.map((message) => ({
          code: "RUN_PERSISTENCE_UNAVAILABLE" as const,
          message,
        })),
      },
    },
  };
}

export function saveSourceHook(source: SourceRecord): ServiceResult<SourceRecord> {
  const snapshot = pinFdaSource(source.id);

  if (!snapshot.ok) {
    return snapshot;
  }

  const savedSource = snapshot.data.pinnedSources.find((item) => item.id === source.id);
  return savedSource ? { ok: true, data: savedSource } : { ok: false, error: "The FDA source could not be pinned." };
}

export function saveFindingHook(
  findingDraft: FindingDraft,
  _record: ClinicalTrialResultRecord,
): ServiceResult<{ finding: FindingRecord; memoryEntries: DepartmentMemoryEntry[] }> {
  const snapshot = promoteFdaFindingById(findingDraft.id);

  if (!snapshot.ok) {
    return snapshot;
  }

  const finding = snapshot.data.promotedFindings.find((item) => item.id === findingDraft.id);

  if (!finding) {
    return { ok: false, error: "The FDA finding could not be promoted." };
  }

  return {
    ok: true,
    data: {
      finding,
      memoryEntries: [],
    },
  };
}

export function createFollowUpTaskHook(suggestion: FollowUpTaskSuggestion): ServiceResult<Task> {
  const snapshot = createFdaFollowUpTask(suggestion);

  if (!snapshot.ok) {
    return snapshot;
  }

  const task = snapshot.data.linkedTasks.find((item) => item.origin?.recordId === suggestion.recordId);
  return task ? { ok: true, data: task } : { ok: false, error: "The FDA follow-up task could not be reloaded." };
}