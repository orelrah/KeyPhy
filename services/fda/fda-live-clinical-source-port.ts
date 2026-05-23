import { fetchClinicalTrialsGovBetaPayloads } from "@/services/fda/clinicaltrials-gov-beta";
import type { FdaClinicalTrialResultsSourcePort, FdaClinicalTrialSourcePayload } from "@/services/fda/fda-source-ports";

const CLINICAL_TRIALS_BETA_ENDPOINT = "/api/fda/clinical-trials-beta";

async function loadClinicalTrialsGovBetaThroughLocalRoute(): Promise<FdaClinicalTrialSourcePayload[]> {
  const response = await fetch(CLINICAL_TRIALS_BETA_ENDPOINT, {
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Unable to load the ClinicalTrials.gov beta adapter path.");
  }

  return (await response.json()) as FdaClinicalTrialSourcePayload[];
}

export const clinicalTrialResultsSourcePort: FdaClinicalTrialResultsSourcePort = {
  async listClinicalTrialResults() {
    if (typeof window === "undefined") {
      return fetchClinicalTrialsGovBetaPayloads();
    }

    return loadClinicalTrialsGovBetaThroughLocalRoute();
  },
};