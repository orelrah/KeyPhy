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

const { buildClinicalTrialResultsSlice } = await import("@/services/fda/fda-intelligence-kernel");
const {
  CLINICAL_TRIALS_GOV_BETA_NCT_ID,
  buildClinicalTrialsGovBetaPayload,
  fetchClinicalTrialsGovBetaPayloads,
} = await import("@/services/fda/clinicaltrials-gov-beta");
const { clinicalTrialResultsSourcePort } = await import("@/services/fda/fda-live-clinical-source-port");

const livePayloads = await clinicalTrialResultsSourcePort.listClinicalTrialResults();
const livePayload = livePayloads[0];

assert.equal(livePayloads.length, 1, "the beta source port should return one exact ClinicalTrials.gov study payload");
assert.equal(livePayload.source.id, CLINICAL_TRIALS_GOV_BETA_NCT_ID, "the beta source port should load the configured exact NCT study");
assert.equal(livePayload.source.sourceMode, "live", "the beta source port should mark the study as live");
assert.equal(livePayload.source.authority, "ClinicalTrials.gov API v2", "the beta source should preserve the official authority");
assert.ok(livePayload.source.url?.includes(CLINICAL_TRIALS_GOV_BETA_NCT_ID), "the beta source should preserve a usable study URL");
assert.equal(livePayload.clinicalResult.outcome, "pending", "the beta source should stay non-adjudicated instead of inferring an outcome from registry data alone");

const liveSlice = buildClinicalTrialResultsSlice(livePayloads);
const liveSource = liveSlice.rawSources[0];
const liveRecord = liveSlice.normalizedRecords[0];
const liveDecision = liveSlice.verificationDecisions[0];

assert.equal(liveSource.sourceMode, "live", "the downstream raw source should preserve live source mode");
assert.equal(liveSource.sourceAuthority, "ClinicalTrials.gov API v2", "the downstream raw source should preserve source authority");
assert.equal(liveSource.url, livePayload.source.url, "the downstream raw source should preserve source URL");
assert.equal(liveRecord.rawSourceIds[0], liveSource.id, "the downstream normalized record should preserve raw source linkage");
assert.equal(liveDecision.status, "needs-review", "the downstream verification state should remain non-final for this beta path");

const incompletePayloads = await fetchClinicalTrialsGovBetaPayloads(async () => ({
  ok: true,
  json: async () => ({
    protocolSection: {
      identificationModule: {
        nctId: CLINICAL_TRIALS_GOV_BETA_NCT_ID,
        briefTitle: "Thin registry record",
        organization: {
          fullName: "ClinicalTrials.gov beta source",
        },
      },
      conditionsModule: {
        conditions: ["Example condition"],
      },
      descriptionModule: {
        briefSummary: "A thin registry record without intervention data.",
      },
    },
  }),
}));

assert.equal(incompletePayloads.length, 0, "the beta adapter should refuse to normalize thin registry data into a trusted payload when essential program fields are missing");

const missingFieldPayload = buildClinicalTrialsGovBetaPayload({
  protocolSection: {
    identificationModule: {
      nctId: CLINICAL_TRIALS_GOV_BETA_NCT_ID,
      briefTitle: "Thin registry record",
      organization: {
        fullName: "ClinicalTrials.gov beta source",
      },
    },
    conditionsModule: {
      conditions: ["Example condition"],
    },
    descriptionModule: {
      briefSummary: "A thin registry record without intervention data.",
    },
  },
});

assert.equal(missingFieldPayload, null, "the mapper should keep thin registry data out of trusted payloads when essential fields are missing");

const missingConditionPayload = buildClinicalTrialsGovBetaPayload({
  protocolSection: {
    identificationModule: {
      nctId: CLINICAL_TRIALS_GOV_BETA_NCT_ID,
      briefTitle: "No condition record",
      organization: {
        fullName: "ClinicalTrials.gov beta source",
      },
    },
    armsInterventionsModule: {
      interventions: [{ type: "DRUG", name: "Example drug" }],
    },
    descriptionModule: {
      briefSummary: "A record without a condition field.",
    },
  },
});

assert.equal(missingConditionPayload, null, "the mapper should refuse records that do not expose a usable condition");

const missingSummaryPayload = buildClinicalTrialsGovBetaPayload({
  protocolSection: {
    identificationModule: {
      nctId: CLINICAL_TRIALS_GOV_BETA_NCT_ID,
      briefTitle: "No summary record",
      organization: {
        fullName: "ClinicalTrials.gov beta source",
      },
    },
    conditionsModule: {
      conditions: ["Example condition"],
    },
    armsInterventionsModule: {
      interventions: [{ type: "DRUG", name: "Example drug" }],
    },
  },
});

assert.equal(missingSummaryPayload, null, "the mapper should refuse records that do not expose a usable summary");

console.log("Validated FDA ClinicalTrials.gov beta path:");
console.log("- the beta adapter returns one exact live study payload through the clinical source port");
console.log("- downstream clinical objects preserve live-source provenance and non-final verification state");
console.log("- thin registry data is refused rather than normalized into misleading trusted state");