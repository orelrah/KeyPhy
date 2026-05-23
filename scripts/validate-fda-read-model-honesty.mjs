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

const { buildClinicalTrialResultsSlice, buildClinicalWorkspaceView, buildPathwayWorkspaceView, buildPromotedFindingRecords, buildRegulatoryPathwaySlice } = await import("@/services/fda/fda-intelligence-kernel");

const clinicalSlice = buildClinicalTrialResultsSlice([
  {
    source: {
      id: "source-1",
      title: "Acme Phase 3 update",
      publisher: "Acme Bio",
      authority: "FDA briefing package",
      url: "https://example.test/source-1",
      announcedAt: "2026-04-20T00:00:00.000Z",
    },
    program: {
      company: "Acme Bio",
      drug: "AX-1",
      indication: "Cancer",
    },
    clinicalResult: {
      phase: "Phase 3",
      outcome: "positive",
      summary: "Source-backed efficacy signal.",
      tags: ["phase-3"],
    },
  },
]);

const clinicalState = {
  canonicalPrograms: clinicalSlice.canonicalPrograms,
  rawSources: clinicalSlice.rawSources,
  evidenceFragments: clinicalSlice.evidenceFragments,
  normalizedRecords: clinicalSlice.normalizedRecords,
  findings: clinicalSlice.findings.map((finding) => ({ ...finding, status: "promoted", promotedAt: "2026-04-21T15:00:00.000Z" })),
  openQuestions: clinicalSlice.openQuestions,
  pathwayStages: [],
  requiredDocuments: [],
  verificationDecisions: clinicalSlice.verificationDecisions,
  workflowRuns: [],
  taskLinks: [],
};

const clinicalView = buildClinicalWorkspaceView(clinicalState);
const clinicalRecord = clinicalView.records[0];
const promotedFindings = buildPromotedFindingRecords(clinicalState);
const promotedFinding = promotedFindings[0];

assert.equal(clinicalRecord.findingStatus, "promoted", "clinical read model should preserve finding status");
assert.equal(clinicalRecord.verificationStatus, "supported", "clinical read model should preserve verification status");
assert.ok(clinicalRecord.verificationRationale, "clinical read model should preserve verification rationale");
assert.ok(clinicalRecord.ambiguity.length > 0, "clinical read model should preserve ambiguity notes");
assert.ok(clinicalRecord.weakInferenceNote, "clinical read model should preserve weak inference notes");
assert.ok(clinicalRecord.sourceUrl, "clinical read model should preserve source traceability");
assert.equal(promotedFinding.verificationStatus, "supported", "promoted finding record should preserve verification status");
assert.ok(promotedFinding.verificationRationale, "promoted finding record should preserve verification rationale");
assert.ok(promotedFinding.ambiguityNotes?.length, "promoted finding record should preserve ambiguity notes");
assert.ok(promotedFinding.weakInferenceNote, "promoted finding record should preserve weak inference note");
assert.ok(promotedFinding.sourceAuthority, "promoted finding record should preserve source authority");
assert.ok(promotedFinding.sourceUrl, "promoted finding record should preserve source traceability");

const pathwaySlice = buildRegulatoryPathwaySlice([
  {
    source: {
      id: "pathway-1",
      title: "Acme pathway update",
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
      summary: "Source-backed but staged pathway map.",
      tags: ["pathway"],
      stage: {
        title: "End-of-Phase-2 planning",
        status: "active",
      },
      requiredDocuments: [
        {
          name: "Briefing package",
          status: "required",
          summary: "Needed for the next step.",
        },
      ],
      openQuestions: ["Comparator expectations remain unresolved."],
      verification: {
        status: "needs-review",
        rationale: "Still staged and not fully verified.",
      },
    },
  },
]);

const pathwayState = {
  canonicalPrograms: pathwaySlice.canonicalPrograms,
  rawSources: pathwaySlice.rawSources,
  evidenceFragments: pathwaySlice.evidenceFragments,
  normalizedRecords: pathwaySlice.normalizedRecords,
  findings: [],
  openQuestions: pathwaySlice.openQuestions,
  pathwayStages: pathwaySlice.pathwayStages,
  requiredDocuments: pathwaySlice.requiredDocuments,
  verificationDecisions: pathwaySlice.verificationDecisions,
  workflowRuns: [],
  taskLinks: [],
};

const pathwayView = buildPathwayWorkspaceView(pathwayState);
const pathway = pathwayView.pathways[0];

assert.ok(pathway.sources[0]?.url, "pathway read model should preserve source URL traceability");
assert.ok(pathway.sources[0]?.announcedAt, "pathway read model should preserve source date traceability");
assert.equal(pathway.verificationDecisions[0]?.status, "needs-review", "pathway read model should preserve non-final verification state");
assert.ok(pathwayView.summary.risks.some((risk) => /staged and intentionally shallow/i.test(risk)), "pathway summary should preserve staged-limit honesty");
assert.ok(clinicalView.summary.implications.some((point) => /promotion and verification are not the same/i.test(point)), "clinical summary should preserve promotion versus verification honesty");

console.log("Validated FDA read-model honesty:");
console.log("- clinical read model preserves finding and verification state");
console.log("- promoted finding records preserve verification state, unresolved context, and source traceability");
console.log("- clinical read model preserves ambiguity, weak inference, and source traceability");
console.log("- pathway read model preserves source traceability and non-final verification state");
console.log("- workflow summaries preserve staged-limit honesty");