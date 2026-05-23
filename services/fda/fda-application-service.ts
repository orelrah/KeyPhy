import {
  buildClinicalWorkspaceView,
  buildFdaWorkspaceSummary,
  buildPathwayWorkspaceView,
  buildPinnedSourceRecords,
  buildPromotedFindingRecords,
  buildWorkspaceMetrics,
} from "@/services/fda/fda-intelligence-kernel";
import {
  listFdaTaskLinks,
  listFdaWorkflowRuns,
  pinFdaRawSource,
  promoteFdaFinding,
  readFdaKernelState,
  saveFdaTaskLink,
  saveFdaWorkflowSlice,
} from "@/services/fda/fda-kernel-repository";
import { executeFdaWorkflow, fdaWorkflowIds } from "@/services/fda/fda-workflow-service";
import { createTask, loadTasks, saveTasks } from "@/services/tasks/tasks-service";
import type { FdaKernelState, FdaTaskLinkReference, FdaWorkflowRun, FollowUpTaskSuggestion } from "@/types/fda";
import type { FdaWorkspaceSnapshot } from "@/types/fda-workspace";
import type { ServiceResult } from "@/types/platform";

function listFindingPromotionBlockers(state: FdaKernelState, findingId: string) {
  const blockers: string[] = [];
  const finding = state.findings.find((item) => item.id === findingId);

  if (!finding) {
    return ["The requested FDA finding was not found."];
  }

  if (finding.normalizedRecordIds.length === 0) {
    blockers.push("The finding has no normalized record linkage.");
  }

  const normalizedRecordById = new Map(state.normalizedRecords.map((record) => [record.id, record]));
  const evidenceFragmentById = new Map(state.evidenceFragments.map((fragment) => [fragment.id, fragment]));
  const rawSourceById = new Map(state.rawSources.map((source) => [source.id, source]));
  const normalizedRecords = finding.normalizedRecordIds.flatMap((recordId) => {
    const record = normalizedRecordById.get(recordId);

    if (!record) {
      blockers.push(`Normalized record ${recordId} is missing.`);
      return [];
    }

    return [record];
  });

  const evidenceFragmentIds = new Set<string>();
  const rawSourceIds = new Set<string>();

  for (const record of normalizedRecords) {
    if (record.workflowId !== finding.workflowId) {
      blockers.push(`Normalized record ${record.id} belongs to a different workflow.`);
    }

    if (record.programId !== finding.programId) {
      blockers.push(`Normalized record ${record.id} belongs to a different program.`);
    }

    if (record.evidenceFragmentIds.length === 0) {
      blockers.push(`Normalized record ${record.id} has no evidence fragment linkage.`);
    }

    if (record.rawSourceIds.length === 0) {
      blockers.push(`Normalized record ${record.id} has no raw source linkage.`);
    }

    for (const evidenceFragmentId of record.evidenceFragmentIds) {
      evidenceFragmentIds.add(evidenceFragmentId);
    }

    for (const rawSourceId of record.rawSourceIds) {
      rawSourceIds.add(rawSourceId);
    }
  }

  for (const evidenceFragmentId of evidenceFragmentIds) {
    const fragment = evidenceFragmentById.get(evidenceFragmentId);

    if (!fragment) {
      blockers.push(`Evidence fragment ${evidenceFragmentId} is missing.`);
      continue;
    }

    if (fragment.workflowId !== finding.workflowId) {
      blockers.push(`Evidence fragment ${fragment.id} belongs to a different workflow.`);
    }

    if (fragment.programId !== finding.programId) {
      blockers.push(`Evidence fragment ${fragment.id} belongs to a different program.`);
    }

    if (!fragment.rawSourceId) {
      blockers.push(`Evidence fragment ${fragment.id} has no raw source linkage.`);
      continue;
    }

    if (!rawSourceIds.has(fragment.rawSourceId)) {
      blockers.push(`Evidence fragment ${fragment.id} is not linked through the finding's normalized records to its raw source.`);
    }

    const source = rawSourceById.get(fragment.rawSourceId);

    if (!source) {
      blockers.push(`Raw source ${fragment.rawSourceId} is missing.`);
      continue;
    }

    if (source.workflowId !== finding.workflowId) {
      blockers.push(`Raw source ${source.id} belongs to a different workflow.`);
    }

    if (source.programId !== finding.programId) {
      blockers.push(`Raw source ${source.id} belongs to a different program.`);
    }

    if (!source.title.trim()) {
      blockers.push(`Raw source ${source.id} is missing a title.`);
    }

    if (!source.sourceAuthority.trim()) {
      blockers.push(`Raw source ${source.id} is missing a source authority.`);
    }
  }

  const verificationDecision = state.verificationDecisions.find(
    (decision) => decision.targetType === "finding" && decision.targetId === finding.id,
  );

  if (!verificationDecision) {
    blockers.push("The finding is missing its verification decision prerequisite.");
  } else {
    if (verificationDecision.workflowId !== finding.workflowId) {
      blockers.push("The verification decision belongs to a different workflow.");
    }

    if (verificationDecision.programId !== finding.programId) {
      blockers.push("The verification decision belongs to a different program.");
    }

    if (verificationDecision.status !== "supported") {
      blockers.push(`The finding verification status is ${verificationDecision.status}, so promotion stays blocked.`);
    }

    if (verificationDecision.normalizedRecordIds.length === 0) {
      blockers.push("The verification decision is missing normalized record linkage.");
    }

    if (verificationDecision.evidenceFragmentIds.length === 0) {
      blockers.push("The verification decision is missing evidence fragment linkage.");
    }

    for (const normalizedRecordId of finding.normalizedRecordIds) {
      if (!verificationDecision.normalizedRecordIds.includes(normalizedRecordId)) {
        blockers.push(`The verification decision does not cover normalized record ${normalizedRecordId}.`);
      }
    }

    for (const evidenceFragmentId of verificationDecision.evidenceFragmentIds) {
      if (!evidenceFragmentIds.has(evidenceFragmentId)) {
        blockers.push(`The verification decision references evidence fragment ${evidenceFragmentId} outside the finding provenance chain.`);
      }
    }
  }

  return Array.from(new Set(blockers));
}

function createWorkflowRun(
  workflowId: FdaWorkflowRun["workflowId"],
  sourceMode: FdaWorkflowRun["sourceMode"],
  sourceIds: string[],
  normalizedRecordIds: string[],
  summaryTitle: string,
  warningMessages: string[],
): FdaWorkflowRun {
  const startedAt = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    workflowId,
    sourceMode,
    status: "completed",
    startedAt,
    completedAt: startedAt,
    sourceIds,
    normalizedRecordIds,
    warningMessages,
    summaryTitle,
  };
}

export function getFdaWorkspaceSnapshot(): ServiceResult<FdaWorkspaceSnapshot> {
  try {
    const state = readFdaKernelState();
    const clinical = buildClinicalWorkspaceView(state);
    const pathway = buildPathwayWorkspaceView(state);
    const metrics = buildWorkspaceMetrics(state);
    const taskLinkIds = new Set(listFdaTaskLinks().map((link) => link.taskId));
    const linkedTasks = loadTasks().filter((task) => taskLinkIds.has(task.id));

    return {
      ok: true,
      data: {
        summary: buildFdaWorkspaceSummary(clinical, pathway, metrics),
        clinical,
        pathway,
        pinnedSources: buildPinnedSourceRecords(state),
        promotedFindings: buildPromotedFindingRecords(state),
        linkedTasks,
        metrics,
        runHistoryCount: listFdaWorkflowRuns().length,
        warnings: [...clinical.warnings, ...pathway.warnings],
      },
    };
  } catch {
    return { ok: false, error: "Unable to assemble the FDA workspace snapshot." };
  }
}

export async function runFdaWorkspaceRefresh(): Promise<ServiceResult<FdaWorkspaceSnapshot>> {
  for (const workflowId of fdaWorkflowIds) {
    const slice = await executeFdaWorkflow(workflowId);
    const run = createWorkflowRun(
      workflowId,
      slice.rawSources[0]?.sourceMode ?? (workflowId === "clinical-trial-results" ? "live" : "staged"),
      slice.rawSources.map((source) => source.id),
      slice.normalizedRecords.map((record) => record.id),
      slice.summaryTitle,
      slice.warningMessages,
    );
    const persisted = saveFdaWorkflowSlice(slice, run);

    if (!persisted.ok) {
      return { ok: false, error: persisted.error };
    }
  }

  return getFdaWorkspaceSnapshot();
}

export function pinFdaSource(sourceId: string): ServiceResult<FdaWorkspaceSnapshot> {
  const result = pinFdaRawSource(sourceId);

  if (!result.ok) {
    return result;
  }

  return getFdaWorkspaceSnapshot();
}

export function promoteFdaFindingById(findingId: string): ServiceResult<FdaWorkspaceSnapshot> {
  const promotionBlockers = listFindingPromotionBlockers(readFdaKernelState(), findingId);

  if (promotionBlockers.length > 0) {
    return {
      ok: false,
      error: `FDA finding promotion is blocked until provenance and verification are complete. ${promotionBlockers.join(" ")}`,
    };
  }

  const result = promoteFdaFinding(findingId);

  if (!result.ok) {
    return result;
  }

  return getFdaWorkspaceSnapshot();
}

export function createFdaFollowUpTask(suggestion: FollowUpTaskSuggestion): ServiceResult<FdaWorkspaceSnapshot> {
  if (!suggestion.title.trim() || !suggestion.detail.trim()) {
    return { ok: false, error: "This task suggestion is incomplete." };
  }

  try {
    const nextTask = createTask(suggestion);
    saveTasks([...loadTasks(), nextTask]);

    const taskLink: FdaTaskLinkReference = {
      id: `task-link-${nextTask.id}`,
      taskId: nextTask.id,
      workflowId: suggestion.workflowId,
      programId: suggestion.programId,
      sourceId: suggestion.sourceId,
      findingId: suggestion.findingId,
      normalizedRecordIds: suggestion.normalizedRecordIds,
      createdAt: new Date().toISOString(),
    };

    const persistedLink = saveFdaTaskLink(taskLink);

    if (!persistedLink.ok) {
      return { ok: false, error: persistedLink.error };
    }

    return getFdaWorkspaceSnapshot();
  } catch {
    return { ok: false, error: "Unable to create the FDA follow-up task locally." };
  }
}