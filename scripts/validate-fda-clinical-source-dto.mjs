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

const clinicalKernelSource = readFileSync(path.join(projectRoot, "services/fda/fda-intelligence-kernel.ts"), "utf8");

assert.equal(
  clinicalKernelSource.includes("StagedClinicalTrialSourceItem"),
  false,
  "clinical kernel path should no longer depend directly on the staged clinical fixture item type",
);

const { stagedClinicalTrialResultsSourcePort } = await import("@/services/fda/fda-staged-source-ports");
const { executeFdaWorkflow } = await import("@/services/fda/fda-workflow-service");

const [firstPayload] = await stagedClinicalTrialResultsSourcePort.listClinicalTrialResults();

assert.ok(firstPayload?.source?.id, "clinical source port should return a DTO with source metadata");
assert.ok(firstPayload?.program?.company, "clinical source port should return a DTO with program identity");
assert.ok(firstPayload?.clinicalResult?.phase, "clinical source port should return a DTO with clinical result payload");
assert.equal("company" in firstPayload, false, "clinical DTO should not expose fixture-shaped top-level company fields");
assert.equal("phase" in firstPayload, false, "clinical DTO should not expose fixture-shaped top-level phase fields");

const clinicalSlice = await executeFdaWorkflow("clinical-trial-results");

assert.ok(clinicalSlice.rawSources.length > 0, "clinical workflow should still resolve records through the clinical DTO path");
assert.ok(clinicalSlice.findings.length > 0, "clinical workflow behavior should remain intact through the clinical DTO path");

console.log("Validated FDA clinical source DTO:");
console.log("- staged clinical adapter maps fixture data into a neutral DTO");
console.log("- clinical workflow still executes through the DTO path");
console.log("- clinical kernel no longer depends directly on the staged clinical fixture item type");