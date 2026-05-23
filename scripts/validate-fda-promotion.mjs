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

  clear() {
    this.#entries.clear();
  }
}

globalThis.window = {
  localStorage: new MemoryStorage(),
};

const { storageKeys } = await import("@/lib/constants");
const { promoteFdaFindingById } = await import("@/services/fda/fda-application-service");
const { readFdaKernelState, saveFdaWorkflowSlice } = await import("@/services/fda/fda-kernel-repository");

function resetKernelState() {
  window.localStorage.removeItem(storageKeys.fdaKernel);
}

function writeKernelState(state) {
  window.localStorage.setItem(storageKeys.fdaKernel, JSON.stringify(state));
}

function createRun(workflowId, sourceIds, normalizedRecordIds) {
  return {
    id: `run-${workflowId}-${normalizedRecordIds.join("-")}`,
    workflowId,
    sourceMode: "staged",
    status: "completed",
    startedAt: "2026-04-21T10:00:00.000Z",
    completedAt: "2026-04-21T10:00:00.000Z",
    sourceIds,
    normalizedRecordIds,
    warningMessages: [],
    summaryTitle: "Validation run",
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
    capturedAt: "2026-04-21T10:00:00.000Z",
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
    createdAt: "2026-04-21T10:00:00.000Z",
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
    decidedAt: "2026-04-21T10:00:00.000Z",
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

function createBrokenKernelState() {
  const slice = createClinicalSlice();

  return {
    canonicalPrograms: slice.canonicalPrograms,
    rawSources: slice.rawSources,
    evidenceFragments: slice.evidenceFragments,
    normalizedRecords: [],
    findings: slice.findings,
    openQuestions: [],
    pathwayStages: [],
    requiredDocuments: [],
    verificationDecisions: slice.verificationDecisions,
    workflowRuns: [],
    taskLinks: [],
    updatedAt: "2026-04-21T10:00:00.000Z",
  };
}

function createKernelStateFromSlice(sliceOverrides = {}) {
  const slice = createClinicalSlice(sliceOverrides);

  return {
    canonicalPrograms: slice.canonicalPrograms,
    rawSources: slice.rawSources,
    evidenceFragments: slice.evidenceFragments,
    normalizedRecords: slice.normalizedRecords,
    findings: slice.findings,
    openQuestions: slice.openQuestions,
    pathwayStages: [],
    requiredDocuments: [],
    verificationDecisions: slice.verificationDecisions,
    workflowRuns: [],
    taskLinks: [],
    updatedAt: "2026-04-21T10:00:00.000Z",
  };
}

function expectBlockedPromotion(state, messagePattern, description) {
  resetKernelState();
  writeKernelState(state);
  const result = promoteFdaFindingById("finding-1");

  assert.equal(result.ok, false, `${description} should block promotion`);
  assert.match(result.error ?? "", /blocked until provenance and verification are complete/i, `${description} should use the promotion blocker path`);
  assert.match(result.error ?? "", messagePattern, `${description} should explain the relevant blocker`);
}

function promotedFindingStatus() {
  return readFdaKernelState().findings.find((finding) => finding.id === "finding-1")?.status;
}

resetKernelState();
saveFdaWorkflowSlice(createClinicalSlice(), createRun("clinical-trial-results", ["source-1"], ["record-1"]));
const supportedPromotion = promoteFdaFindingById("finding-1");
assert.equal(supportedPromotion.ok, true, "supported promotion case should succeed");
assert.equal(promotedFindingStatus(), "promoted", "supported promotion should persist promoted status");

resetKernelState();
writeKernelState(createBrokenKernelState());
const blockedPromotion = promoteFdaFindingById("finding-1");
assert.equal(blockedPromotion.ok, false, "promotion should fail when provenance is incomplete");
assert.match(blockedPromotion.error ?? "", /blocked until provenance and verification are complete/i);

expectBlockedPromotion(
  createKernelStateFromSlice({
    rawSources: [],
  }),
  /raw source source-1 is missing/i,
  "missing raw source linkage",
);

expectBlockedPromotion(
  createKernelStateFromSlice({
    verificationDecisions: [
      {
        id: "verification-1",
        workflowId: "clinical-trial-results",
        programId: "program-acme-ax1-cancer",
        targetType: "finding",
        targetId: "finding-1",
        status: "supported",
        rationale: "The verification decision is misaligned to the finding record set.",
        normalizedRecordIds: ["record-2"],
        evidenceFragmentIds: ["evidence-1"],
        decidedAt: "2026-04-21T10:00:00.000Z",
      },
    ],
  }),
  /does not cover normalized record record-1/i,
  "misaligned verification decision",
);

expectBlockedPromotion(
  createKernelStateFromSlice({
    normalizedRecords: [
      {
        ...createClinicalSlice().normalizedRecords[0],
        programId: "program-other",
      },
    ],
  }),
  /belongs to a different program/i,
  "normalized record program mismatch",
);

resetKernelState();
saveFdaWorkflowSlice(createClinicalSlice(), createRun("clinical-trial-results", ["source-1"], ["record-1"]));
assert.equal(promoteFdaFindingById("finding-1").ok, true, "setup promotion for rerun preservation should succeed");
saveFdaWorkflowSlice(createClinicalSlice(), createRun("clinical-trial-results", ["source-1"], ["record-1"]));
assert.equal(promotedFindingStatus(), "promoted", "promoted finding should survive rerun when provenance still resolves");

resetKernelState();
saveFdaWorkflowSlice(createClinicalSlice(), createRun("clinical-trial-results", ["source-1"], ["record-1"]));
assert.equal(promoteFdaFindingById("finding-1").ok, true, "setup promotion for failure case should succeed");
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
        rationale: "The rerun no longer supports promotion.",
        normalizedRecordIds: ["record-1"],
        evidenceFragmentIds: ["evidence-1"],
        decidedAt: "2026-04-21T11:00:00.000Z",
      },
    ],
  }),
  createRun("clinical-trial-results", ["source-1"], ["record-1"]),
);
assert.equal(promotedFindingStatus(), "draft", "promoted finding should fall back to draft when rerun verification no longer supports it");

resetKernelState();
saveFdaWorkflowSlice(createClinicalSlice(), createRun("clinical-trial-results", ["source-1"], ["record-1"]));
assert.equal(promoteFdaFindingById("finding-1").ok, true, "setup promotion for rerun provenance misalignment case should succeed");
saveFdaWorkflowSlice(
  createClinicalSlice({
    normalizedRecords: [
      {
        ...createClinicalSlice().normalizedRecords[0],
        rawSourceIds: ["source-2"],
      },
    ],
  }),
  createRun("clinical-trial-results", ["source-1"], ["record-1"]),
);
assert.equal(promotedFindingStatus(), "draft", "promoted finding should fall back to draft when rerun source and record linkage no longer align");

console.log("Validated FDA promotion fixtures:");
console.log("- supported promotion case");
console.log("- insufficient provenance case");
console.log("- missing raw source failure case");
console.log("- misaligned verification decision failure case");
console.log("- normalized record program mismatch failure case");
console.log("- rerun preservation success case");
console.log("- rerun preservation failure case");
console.log("- rerun provenance misalignment failure case");