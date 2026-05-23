import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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

const workflowServiceSource = readFileSync(path.join(projectRoot, "services/fda/fda-workflow-service.ts"), "utf8");

assert.equal(
  workflowServiceSource.includes("@/data/mock/"),
  false,
  "workflow service should not import staged fixture modules directly once source ports are extracted",
);

const { executeFdaWorkflow } = await import("@/services/fda/fda-workflow-service");

const clinicalSlice = await executeFdaWorkflow("clinical-trial-results");
const pathwaySlice = await executeFdaWorkflow("regulatory-pathway-mapping");

assert.ok(clinicalSlice.rawSources.length > 0, "clinical workflow should resolve a source through the clinical source port");
assert.equal(clinicalSlice.rawSources[0]?.sourceMode, "live", "clinical workflow should now run through the live beta source port");
assert.ok(pathwaySlice.pathwayStages.length > 0, "pathway workflow should still resolve staged sources through the source port");

console.log("Validated FDA source ports:");
console.log("- workflow service runs the ClinicalTrials.gov beta source through the clinical source port");
console.log("- workflow service runs pathway staged sources through the source port");
console.log("- workflow service no longer imports fixture modules directly");