import { storageKeys } from "@/lib/constants";
import { readStorage, writeStorage } from "@/services/storage/local-store";
import type {
  FdaCanonicalProgramIdentity,
  FdaFinding,
  FdaKernelState,
  FdaRawSource,
  FdaTaskLinkReference,
  FdaWorkflowRun,
  FdaWorkflowSlice,
} from "@/types/fda";
import type { ServiceResult } from "@/types/platform";

function createEmptyKernelState(): FdaKernelState {
  return {
    canonicalPrograms: [],
    rawSources: [],
    evidenceFragments: [],
    normalizedRecords: [],
    findings: [],
    openQuestions: [],
    pathwayStages: [],
    requiredDocuments: [],
    verificationDecisions: [],
    workflowRuns: [],
    taskLinks: [],
  };
}

function normalizeKernelState(candidate: unknown): FdaKernelState {
  const fallback = createEmptyKernelState();

  if (!candidate || typeof candidate !== "object") {
    return fallback;
  }

  const value = candidate as Partial<FdaKernelState>;

  return {
    canonicalPrograms: Array.isArray(value.canonicalPrograms) ? value.canonicalPrograms : [],
    rawSources: Array.isArray(value.rawSources) ? value.rawSources : [],
    evidenceFragments: Array.isArray(value.evidenceFragments) ? value.evidenceFragments : [],
    normalizedRecords: Array.isArray(value.normalizedRecords) ? value.normalizedRecords : [],
    findings: Array.isArray(value.findings) ? value.findings : [],
    openQuestions: Array.isArray(value.openQuestions) ? value.openQuestions : [],
    pathwayStages: Array.isArray(value.pathwayStages) ? value.pathwayStages : [],
    requiredDocuments: Array.isArray(value.requiredDocuments) ? value.requiredDocuments : [],
    verificationDecisions: Array.isArray(value.verificationDecisions) ? value.verificationDecisions : [],
    workflowRuns: Array.isArray(value.workflowRuns) ? value.workflowRuns : [],
    taskLinks: Array.isArray(value.taskLinks) ? value.taskLinks : [],
    updatedAt: value.updatedAt,
  };
}

function writeFdaKernelState(state: FdaKernelState) {
  const nextState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };

  writeStorage(storageKeys.fdaKernel, nextState);
  return nextState;
}

function upsertById<T extends { id: string }>(items: T[], nextItem: T) {
  return [...items.filter((item) => item.id !== nextItem.id), nextItem];
}

function replaceWorkflowItems<T extends { id: string; workflowId: string }>(
  current: T[],
  workflowId: string,
  incoming: T[],
  mergeItem?: (existing: T | undefined, nextItem: T) => T,
) {
  const currentById = new Map(current.map((item) => [item.id, item]));
  const preservedIncoming = incoming.map((item) => (mergeItem ? mergeItem(currentById.get(item.id), item) : item));

  return [...current.filter((item) => item.workflowId !== workflowId), ...preservedIncoming];
}

function mergeCanonicalPrograms(current: FdaCanonicalProgramIdentity[], incoming: FdaCanonicalProgramIdentity[]) {
  return Array.from(
    incoming.reduce((accumulator, program) => {
      const existing = accumulator.get(program.id);

      if (!existing) {
        accumulator.set(program.id, program);
        return accumulator;
      }

      accumulator.set(program.id, {
        ...existing,
        currentPhase: program.currentPhase ?? existing.currentPhase,
        latestOutcome: program.latestOutcome ?? existing.latestOutcome,
        latestSignal: program.latestSignal ?? existing.latestSignal,
        latestStatus: program.latestStatus ?? existing.latestStatus,
        sourceIds: Array.from(new Set([...existing.sourceIds, ...program.sourceIds])),
        workflowIds: Array.from(new Set([...existing.workflowIds, ...program.workflowIds])),
        lastUpdatedAt: existing.lastUpdatedAt > program.lastUpdatedAt ? existing.lastUpdatedAt : program.lastUpdatedAt,
      });
      return accumulator;
    }, new Map(current.map((program) => [program.id, program]))),
  ).map(([, program]) => program);
}

function preservePinnedSource(existing: FdaRawSource | undefined, nextItem: FdaRawSource) {
  return existing?.pinnedAt ? { ...nextItem, pinnedAt: existing.pinnedAt } : nextItem;
}

function canPreservePromotedFinding(nextItem: FdaFinding, slice: FdaWorkflowSlice) {
  if (nextItem.normalizedRecordIds.length === 0) {
    return false;
  }

  const normalizedRecordById = new Map(slice.normalizedRecords.map((record) => [record.id, record]));
  const evidenceFragmentById = new Map(slice.evidenceFragments.map((fragment) => [fragment.id, fragment]));
  const rawSourceById = new Map(slice.rawSources.map((source) => [source.id, source]));
  const verificationDecision = slice.verificationDecisions.find(
    (decision) => decision.targetType === "finding" && decision.targetId === nextItem.id,
  );

  if (!verificationDecision || verificationDecision.status !== "supported") {
    return false;
  }

  const normalizedRecords = nextItem.normalizedRecordIds.map((recordId) => normalizedRecordById.get(recordId));

  if (normalizedRecords.some((record) => !record)) {
    return false;
  }

  const evidenceFragmentIds = new Set<string>();
  const rawSourceIds = new Set<string>();

  for (const record of normalizedRecords) {
    if (!record || record.workflowId !== nextItem.workflowId || record.programId !== nextItem.programId) {
      return false;
    }

    if (record.evidenceFragmentIds.length === 0 || record.rawSourceIds.length === 0) {
      return false;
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

    if (!fragment || fragment.workflowId !== nextItem.workflowId || fragment.programId !== nextItem.programId) {
      return false;
    }

    if (!fragment.rawSourceId || !rawSourceIds.has(fragment.rawSourceId)) {
      return false;
    }

    const source = rawSourceById.get(fragment.rawSourceId);

    if (!source || source.workflowId !== nextItem.workflowId || source.programId !== nextItem.programId) {
      return false;
    }
  }

  if (verificationDecision.workflowId !== nextItem.workflowId || verificationDecision.programId !== nextItem.programId) {
    return false;
  }

  if (verificationDecision.normalizedRecordIds.length === 0 || verificationDecision.evidenceFragmentIds.length === 0) {
    return false;
  }

  for (const normalizedRecordId of nextItem.normalizedRecordIds) {
    if (!verificationDecision.normalizedRecordIds.includes(normalizedRecordId)) {
      return false;
    }
  }

  for (const evidenceFragmentId of verificationDecision.evidenceFragmentIds) {
    if (!evidenceFragmentIds.has(evidenceFragmentId)) {
      return false;
    }
  }

  return true;
}

function preservePromotedFinding(existing: FdaFinding | undefined, nextItem: FdaFinding, slice: FdaWorkflowSlice) {
  if (existing?.status === "promoted" && canPreservePromotedFinding(nextItem, slice)) {
    const promotedFinding: FdaFinding = {
      ...nextItem,
      status: "promoted",
      promotedAt: existing.promotedAt ?? nextItem.promotedAt,
    };

    return promotedFinding;
  }

  return nextItem;
}

function isActiveClinicalTaskLink(taskLink: FdaTaskLinkReference, state: FdaKernelState) {
  if (!taskLink.findingId || !taskLink.sourceId || taskLink.normalizedRecordIds.length === 0) {
    return false;
  }

  const finding = state.findings.find((item) => item.id === taskLink.findingId);

  if (!finding || finding.workflowId !== "clinical-trial-results" || finding.status !== "promoted") {
    return false;
  }

  if (finding.programId !== taskLink.programId) {
    return false;
  }

  const source = state.rawSources.find((item) => item.id === taskLink.sourceId);

  if (!source || source.workflowId !== "clinical-trial-results" || source.programId !== taskLink.programId) {
    return false;
  }

  for (const normalizedRecordId of taskLink.normalizedRecordIds) {
    const record = state.normalizedRecords.find((item) => item.id === normalizedRecordId);

    if (!record || record.workflowId !== "clinical-trial-results" || record.programId !== taskLink.programId) {
      return false;
    }

    if (!finding.normalizedRecordIds.includes(record.id)) {
      return false;
    }

    if (!record.rawSourceIds.includes(source.id)) {
      return false;
    }
  }

  const verificationDecision = state.verificationDecisions.find(
    (decision) => decision.targetType === "finding" && decision.targetId === finding.id,
  );

  if (!verificationDecision || verificationDecision.status !== "supported") {
    return false;
  }

  if (verificationDecision.workflowId !== finding.workflowId || verificationDecision.programId !== finding.programId) {
    return false;
  }

  for (const normalizedRecordId of taskLink.normalizedRecordIds) {
    if (!verificationDecision.normalizedRecordIds.includes(normalizedRecordId)) {
      return false;
    }
  }

  return true;
}

function filterActiveTaskLinks(taskLinks: FdaTaskLinkReference[], state: FdaKernelState, workflowId: FdaWorkflowSlice["workflowId"]) {
  if (workflowId !== "clinical-trial-results") {
    return taskLinks;
  }

  return taskLinks.filter((taskLink) => taskLink.workflowId !== workflowId || isActiveClinicalTaskLink(taskLink, state));
}

export function readFdaKernelState() {
  return normalizeKernelState(readStorage<FdaKernelState | Record<string, unknown>>(storageKeys.fdaKernel, createEmptyKernelState()));
}

export function saveFdaWorkflowSlice(slice: FdaWorkflowSlice, run: FdaWorkflowRun): ServiceResult<FdaKernelState> {
  try {
    const state = readFdaKernelState();
    const candidateState: FdaKernelState = {
      ...state,
      canonicalPrograms: mergeCanonicalPrograms(state.canonicalPrograms, slice.canonicalPrograms),
      rawSources: replaceWorkflowItems(state.rawSources, slice.workflowId, slice.rawSources, preservePinnedSource),
      evidenceFragments: replaceWorkflowItems(state.evidenceFragments, slice.workflowId, slice.evidenceFragments),
      normalizedRecords: replaceWorkflowItems(state.normalizedRecords, slice.workflowId, slice.normalizedRecords),
      findings: replaceWorkflowItems(state.findings, slice.workflowId, slice.findings, (existing, nextItem) => preservePromotedFinding(existing, nextItem, slice)),
      openQuestions: replaceWorkflowItems(state.openQuestions, slice.workflowId, slice.openQuestions),
      pathwayStages: replaceWorkflowItems(state.pathwayStages, slice.workflowId, slice.pathwayStages),
      requiredDocuments: replaceWorkflowItems(state.requiredDocuments, slice.workflowId, slice.requiredDocuments),
      verificationDecisions: replaceWorkflowItems(state.verificationDecisions, slice.workflowId, slice.verificationDecisions),
      workflowRuns: upsertById(state.workflowRuns, run),
      taskLinks: state.taskLinks,
    };
    const nextState = writeFdaKernelState({
      ...candidateState,
      taskLinks: filterActiveTaskLinks(candidateState.taskLinks, candidateState, slice.workflowId),
    });

    return { ok: true, data: nextState };
  } catch {
    return { ok: false, error: "Unable to persist the FDA workflow slice locally." };
  }
}

export function pinFdaRawSource(sourceId: string): ServiceResult<FdaRawSource> {
  try {
    const state = readFdaKernelState();
    const source = state.rawSources.find((item) => item.id === sourceId);

    if (!source) {
      return { ok: false, error: "The requested FDA source was not found." };
    }

    const nextSource = {
      ...source,
      pinnedAt: source.pinnedAt ?? new Date().toISOString(),
    };

    writeFdaKernelState({
      ...state,
      rawSources: upsertById(state.rawSources, nextSource),
    });

    return { ok: true, data: nextSource };
  } catch {
    return { ok: false, error: "Unable to pin the FDA source locally." };
  }
}

export function promoteFdaFinding(findingId: string): ServiceResult<FdaFinding> {
  try {
    const state = readFdaKernelState();
    const finding = state.findings.find((item) => item.id === findingId);

    if (!finding) {
      return { ok: false, error: "The requested FDA finding was not found." };
    }

    const nextFinding: FdaFinding = {
      ...finding,
      status: "promoted",
      promotedAt: finding.promotedAt ?? new Date().toISOString(),
    };

    writeFdaKernelState({
      ...state,
      findings: upsertById(state.findings, nextFinding),
    });

    return { ok: true, data: nextFinding };
  } catch {
    return { ok: false, error: "Unable to promote the FDA finding locally." };
  }
}

export function listFdaWorkflowRuns() {
  return readFdaKernelState().workflowRuns.slice().sort((left, right) => right.startedAt.localeCompare(left.startedAt));
}

export function listFdaTaskLinks() {
  return readFdaKernelState().taskLinks.slice().sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export function saveFdaTaskLink(taskLink: FdaTaskLinkReference): ServiceResult<FdaTaskLinkReference> {
  try {
    const state = readFdaKernelState();

    writeFdaKernelState({
      ...state,
      taskLinks: upsertById(state.taskLinks, taskLink),
    });

    return { ok: true, data: taskLink };
  } catch {
    return { ok: false, error: "Unable to save the FDA task linkage locally." };
  }
}