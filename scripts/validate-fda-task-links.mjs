import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, "..");

function resolveAlias(specifier) {
  if (!specifier.startsWith("@/")) {
    return null;
  }

  const targetPath = path.join(projectRoot, specifier.slice(2));
  const candidates = [
    targetPath,
    `${targetPath}.ts`,
    `${targetPath}.tsx`,
    `${targetPath}.js`,
    path.join(targetPath, "index.ts"),
    path.join(targetPath, "index.tsx"),
    path.join(targetPath, "index.js"),
  ];

  const match = candidates.find((candidate) => existsSync(candidate));
  return match ? pathToFileURL(match).href : null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    const resolvedAlias = resolveAlias(specifier);

    if (resolvedAlias) {
      return nextResolve(resolvedAlias, context);
    }

    return nextResolve(specifier, context);
  },
});

class MemoryStorage {
  #entries = new Map();

  getItem(key) {
    return this.#entries.has(key) ? this.#entries.get(key) : null;
  }

  setItem(key, value) {
    this.#entries.set(key, String(value));
  }

  removeItem(key) {
    this.#entries.delete(key);
  }
}

globalThis.window = {
  localStorage: new MemoryStorage(),
};

const { storageKeys } = await import("@/lib/constants");
const { getFdaWorkspaceSnapshot, promoteFdaFindingById } = await import("@/services/fda/fda-application-service");
const { listFdaTaskLinks, readFdaKernelState, saveFdaTaskLink, saveFdaWorkflowSlice } = await import("@/services/fda/fda-kernel-repository");
const { createTask, loadTasks, saveTasks } = await import("@/services/tasks/tasks-service");

function resetLocalState() {
  window.localStorage.removeItem(storageKeys.fdaKernel);
  window.localStorage.removeItem(storageKeys.tasks);
}

function createRun(sourceIds, normalizedRecordIds) {
  return {
    id: `run-clinical-${normalizedRecordIds.join("-") || "empty"}`,
    workflowId: "clinical-trial-results",
    sourceMode: "staged",
    status: "completed",
    startedAt: "2026-04-21T13:00:00.000Z",
    completedAt: "2026-04-21T13:00:00.000Z",
    sourceIds,
    normalizedRecordIds,
    warningMessages: [],
    summaryTitle: "Clinical rerun validation",
  };
}

function createClinicalSlice(overrides = {}) {
  const workflowId = "clinical-trial-results";
  const programId = "program-acme-ax1-cancer";
  const rawSource = {
    id: "source-1",
    workflowId,
    programId,
    sourceMode: "staged",
    sourceCategory: "clinical-update",
    title: "Acme announces Phase 3 update",
    sourceAuthority: "FDA briefing package",
    company: "Acme Bio",
    drug: "AX-1",
    indication: "Cancer",
    announcedAt: "2026-04-20T00:00:00.000Z",
    url: "https://example.test/source-1",
    summary: "Phase 3 update with source-backed efficacy signal.",
    tags: ["phase-3"],
    capturedAt: "2026-04-21T13:00:00.000Z",
  };
  const evidenceFragment = {
    id: "evidence-1",
    workflowId,
    programId,
    rawSourceId: rawSource.id,
    kind: "summary",
    excerpt: rawSource.summary,
    sourceTitle: rawSource.title,
    sourceAuthority: rawSource.sourceAuthority,
    sourceUrl: rawSource.url,
    sourceDate: rawSource.announcedAt,
    locator: "summary",
  };
  const normalizedRecord = {
    id: "record-1",
    workflowId,
    programId,
    type: "clinical-trial-result",
    title: rawSource.title,
    summary: rawSource.summary,
    evidenceFragmentIds: [evidenceFragment.id],
    rawSourceIds: [rawSource.id],
    phase: "Phase 3",
    outcome: "positive",
    signal: "accelerating",
    confidence: "high",
    announcedAt: rawSource.announcedAt,
    tags: rawSource.tags,
  };
  const finding = {
    id: "finding-1",
    workflowId,
    programId,
    normalizedRecordIds: [normalizedRecord.id],
    title: "Acme Bio / AX-1",
    claim: "Phase 3 positive signal in Cancer.",
    relevance: "high",
    signal: "accelerating",
    confidence: "high",
    status: "draft",
    ambiguityNotes: ["The signal is source-backed but still requires verification discipline."],
    weakInferenceNote: "Do not treat the signal as settled without explicit verification.",
    createdAt: "2026-04-21T13:00:00.000Z",
  };
  const verificationDecision = {
    id: "verification-1",
    workflowId,
    programId,
    targetType: "finding",
    targetId: finding.id,
    status: "supported",
    rationale: "The staged slice supports this finding for promotion.",
    normalizedRecordIds: [normalizedRecord.id],
    evidenceFragmentIds: [evidenceFragment.id],
    decidedAt: "2026-04-21T13:00:00.000Z",
  };
  const canonicalProgram = {
    id: programId,
    company: rawSource.company,
    drug: rawSource.drug,
    indication: rawSource.indication,
    currentPhase: normalizedRecord.phase,
    latestOutcome: normalizedRecord.outcome,
    latestSignal: normalizedRecord.signal,
    latestStatus: "advancing",
    sourceIds: [rawSource.id],
    workflowIds: [workflowId],
    lastUpdatedAt: rawSource.announcedAt,
  };

  return {
    workflowId,
    summaryTitle: "Fixture slice",
    rawSources: [rawSource],
    evidenceFragments: [evidenceFragment],
    normalizedRecords: [normalizedRecord],
    findings: [finding],
    openQuestions: [],
    pathwayStages: [],
    requiredDocuments: [],
    verificationDecisions: [verificationDecision],
    canonicalPrograms: [canonicalProgram],
    warningMessages: [],
    ...overrides,
  };
}

function createLinkedTaskRecord() {
  const task = createTask({
    title: "Review AX-1 Phase 3 outcome",
    detail: "Turn the readout into a decision note.",
    priority: "High",
    group: "This Week",
    dueLabel: "This week",
  });

  saveTasks([...loadTasks(), task]);

  return task;
}

function createTaskLink(taskId) {
  const result = saveFdaTaskLink({
    id: `task-link-${taskId}`,
    taskId,
    workflowId: "clinical-trial-results",
    programId: "program-acme-ax1-cancer",
    sourceId: "source-1",
    findingId: "finding-1",
    normalizedRecordIds: ["record-1"],
    createdAt: "2026-04-21T13:05:00.000Z",
  });

  assert.equal(result.ok, true, "task link should save during setup");
}

resetLocalState();
saveFdaWorkflowSlice(createClinicalSlice(), createRun(["source-1"], ["record-1"]));
assert.equal(promoteFdaFindingById("finding-1").ok, true, "setup promotion for valid task-link case should succeed");
const preservedTask = createLinkedTaskRecord();
createTaskLink(preservedTask.id);
saveFdaWorkflowSlice(createClinicalSlice(), createRun(["source-1"], ["record-1"]));
assert.equal(listFdaTaskLinks().length, 1, "valid task link should survive rerun when promoted finding remains valid");
assert.equal(getFdaWorkspaceSnapshot().data?.linkedTasks.length, 1, "workspace snapshot should still expose the active linked task");

resetLocalState();
saveFdaWorkflowSlice(createClinicalSlice(), createRun(["source-1"], ["record-1"]));
assert.equal(promoteFdaFindingById("finding-1").ok, true, "setup promotion for stale-link case should succeed");
const staleTask = createLinkedTaskRecord();
createTaskLink(staleTask.id);
saveFdaWorkflowSlice(
  createClinicalSlice({
    verificationDecisions: [
      {
        id: "verification-1",
        workflowId: "clinical-trial-results",
        programId: "program-acme-ax1-cancer",
        targetType: "finding",
        targetId: "finding-1",
        status: "needs-review",
        rationale: "The rerun no longer supports the prior promoted interpretation.",
        normalizedRecordIds: ["record-1"],
        evidenceFragmentIds: ["evidence-1"],
        decidedAt: "2026-04-21T14:00:00.000Z",
      },
    ],
  }),
  createRun(["source-1"], ["record-1"]),
);
assert.equal(readFdaKernelState().findings[0]?.status, "draft", "the rerun should downgrade the finding before link evaluation");
assert.equal(listFdaTaskLinks().length, 0, "stale task link should be removed from active FDA linkage after rerun downgrade");
assert.equal(getFdaWorkspaceSnapshot().data?.linkedTasks.length, 0, "workspace snapshot should not report a stale linked task as active");
assert.equal(loadTasks().some((task) => task.id === staleTask.id), true, "task history should remain in the task store after linkage removal");

console.log("Validated FDA task-link fixtures:");
console.log("- valid task-link preservation case");
console.log("- stale-link removal case after rerun downgrade");