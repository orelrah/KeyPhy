import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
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
const { buildRegulatoryPathwaySlice } = await import("@/services/fda/fda-intelligence-kernel");
const { stagedRegulatoryPathwaySourcePort } = await import("@/services/fda/fda-staged-source-ports");
const { readFdaKernelState, saveFdaWorkflowSlice } = await import("@/services/fda/fda-kernel-repository");

const pathwayKernelSource = readFileSync(path.join(projectRoot, "services/fda/fda-intelligence-kernel.ts"), "utf8");

assert.equal(
  pathwayKernelSource.includes("StagedRegulatoryPathwaySourceItem"),
  false,
  "pathway kernel path should no longer depend directly on the staged pathway fixture item type",
);

function resetKernelState() {
  window.localStorage.removeItem(storageKeys.fdaKernel);
}

function createRun(sourceIds, normalizedRecordIds) {
  return {
    id: `run-pathway-${normalizedRecordIds.join("-") || "empty"}`,
    workflowId: "regulatory-pathway-mapping",
    sourceMode: "staged",
    status: "completed",
    startedAt: "2026-04-21T12:00:00.000Z",
    completedAt: "2026-04-21T12:00:00.000Z",
    sourceIds,
    normalizedRecordIds,
    warningMessages: [],
    summaryTitle: "Pathway validation run",
  };
}

function createValidPathwayItem() {
  return {
    source: {
      id: "pathway-1",
      title: "Acme outlines the staged path for AX-1",
      publisher: "Acme Bio",
      authority: "FDA meeting notes",
      url: "https://example.test/pathway-1",
      announcedAt: "2026-04-20T00:00:00.000Z",
    },
    program: {
      company: "Acme Bio",
      drug: "AX-1",
      indication: "Cancer",
    },
    pathwayAssessment: {
      summary: "The sponsor is preparing an end-of-Phase-2 interaction with a staged briefing package.",
      tags: ["oncology", "pathway"],
      stage: {
        title: "End-of-Phase-2 interaction planning",
        status: "active",
      },
      requiredDocuments: [
        {
          name: "End-of-Phase-2 briefing package",
          status: "required",
          summary: "A briefing package is needed to frame the next-stage path.",
        },
      ],
      openQuestions: ["Comparator strategy remains unresolved."],
      verification: {
        status: "needs-review",
        rationale: "The stage is source-backed but still not fully verified.",
      },
    },
  };
}

const [firstPathwayPayload] = stagedRegulatoryPathwaySourcePort.listRegulatoryPathwayItems();

assert.ok(firstPathwayPayload?.source?.id, "pathway source port should return a DTO with source metadata");
assert.ok(firstPathwayPayload?.program?.company, "pathway source port should return a DTO with program identity");
assert.ok(firstPathwayPayload?.pathwayAssessment?.stage?.title, "pathway source port should return a DTO with pathway assessment data");
assert.equal("company" in firstPathwayPayload, false, "pathway DTO should not expose fixture-shaped top-level company fields");
assert.equal("stageTitle" in firstPathwayPayload, false, "pathway DTO should not expose fixture-shaped top-level stage fields");

resetKernelState();
const validSlice = buildRegulatoryPathwaySlice([createValidPathwayItem()]);
assert.equal(validSlice.pathwayStages.length, 1, "valid pathway item should produce one stage");
assert.equal(validSlice.requiredDocuments.length, 1, "valid pathway item should produce one required document");
assert.equal(validSlice.openQuestions.length, 1, "valid pathway item should produce one open question");
assert.equal(validSlice.rawSources.length, 1, "valid pathway item should produce one raw source");
assert.equal(validSlice.evidenceFragments.length, 2, "valid pathway item should produce stage and document evidence fragments");

saveFdaWorkflowSlice(validSlice, createRun(validSlice.rawSources.map((source) => source.id), validSlice.normalizedRecords.map((record) => record.id)));
const validState = readFdaKernelState();
const persistedStage = validState.pathwayStages[0];
const persistedDocument = validState.requiredDocuments[0];
const persistedQuestion = validState.openQuestions[0];

assert.ok(persistedStage, "valid pathway stage should persist");
assert.ok(persistedDocument, "valid required document should persist");
assert.ok(persistedQuestion, "valid open question should persist");
assert.deepEqual(persistedStage.sourceIds, ["pathway-1"], "pathway stage should retain raw source linkage");
assert.deepEqual(persistedDocument.sourceIds, ["pathway-1"], "required document should retain raw source linkage");
assert.equal(persistedStage.evidenceFragmentIds.length, 1, "pathway stage should retain evidence linkage");
assert.equal(persistedDocument.evidenceFragmentIds.length, 1, "required document should retain evidence linkage");
assert.deepEqual(persistedQuestion.normalizedRecordIds, ["record-pathway-1"], "open question should retain normalized record linkage");

resetKernelState();
const brokenSlice = buildRegulatoryPathwaySlice([
  {
    ...createValidPathwayItem(),
    pathwayAssessment: {
      ...createValidPathwayItem().pathwayAssessment,
      stage: {
        ...createValidPathwayItem().pathwayAssessment.stage,
        title: "",
      },
    },
  },
]);
assert.equal(brokenSlice.pathwayStages.length, 0, "broken pathway item should not produce a persisted stage");
assert.equal(brokenSlice.requiredDocuments.length, 0, "broken pathway item should not produce persisted required documents");
assert.equal(brokenSlice.openQuestions.length, 0, "broken pathway item should not produce persisted open questions");
assert.equal(brokenSlice.rawSources.length, 0, "broken pathway item should not produce a raw source record");
assert.equal(brokenSlice.warningMessages.length, 1, "broken pathway item should emit an explicit warning");

saveFdaWorkflowSlice(brokenSlice, createRun([], []));
const brokenState = readFdaKernelState();
assert.equal(brokenState.pathwayStages.length, 0, "broken pathway item should not silently persist a stage");
assert.equal(brokenState.requiredDocuments.length, 0, "broken pathway item should not silently persist documents");

console.log("Validated FDA pathway fixtures:");
console.log("- valid pathway persistence case");
console.log("- broken source-link/input case");
console.log("- staged pathway adapter maps fixture data into a pathway DTO");
console.log("- pathway kernel no longer depends directly on the staged pathway fixture item type");