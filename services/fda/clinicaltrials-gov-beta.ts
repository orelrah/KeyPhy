import type { FdaClinicalTrialSourcePayload } from "@/services/fda/fda-source-ports";
import type { TrialPhase } from "@/types/fda";

export const CLINICAL_TRIALS_GOV_BETA_NCT_ID = "NCT04280705";
const CLINICAL_TRIALS_GOV_API_BASE_URL = "https://clinicaltrials.gov/api/v2/studies";
const CLINICAL_TRIALS_GOV_STUDY_URL_BASE = "https://clinicaltrials.gov/study";

interface ClinicalTrialsGovStudyRecord {
  protocolSection?: {
    identificationModule?: {
      nctId?: string;
      briefTitle?: string;
      officialTitle?: string;
      organization?: {
        fullName?: string;
      };
    };
    statusModule?: {
      overallStatus?: string;
      studyFirstSubmitDate?: string;
      primaryCompletionDateStruct?: {
        date?: string;
      };
      completionDateStruct?: {
        date?: string;
      };
      lastUpdatePostDateStruct?: {
        date?: string;
      };
    };
    designModule?: {
      phases?: string[];
    };
    conditionsModule?: {
      conditions?: string[];
    };
    armsInterventionsModule?: {
      interventions?: Array<{
        type?: string;
        name?: string;
      }>;
    };
    descriptionModule?: {
      briefSummary?: string;
      detailedDescription?: string;
    };
  };
  hasResults?: boolean;
  resultsSection?: {
    statusModule?: {
      resultsFirstPostDateStruct?: {
        date?: string;
      };
    };
  };
}

function mapClinicalTrialsGovPhase(value?: string): TrialPhase {
  if (value === "PHASE3") {
    return "Phase 3";
  }

  if (value === "PHASE2") {
    return "Phase 2";
  }

  if (value === "PHASE1" || value === "EARLY_PHASE1") {
    return "Phase 1";
  }

  return "Unknown";
}

function normalizeStudyStatus(value?: string) {
  return value?.toLowerCase().replace(/_/g, " ") ?? "unknown";
}

function firstDrugInterventionName(study: ClinicalTrialsGovStudyRecord) {
  return study.protocolSection?.armsInterventionsModule?.interventions?.find((intervention) => intervention.type === "DRUG" && intervention.name)?.name;
}

function preferredSummary(study: ClinicalTrialsGovStudyRecord) {
  const descriptionModule = study.protocolSection?.descriptionModule;
  return descriptionModule?.briefSummary ?? descriptionModule?.detailedDescription;
}

function preferredAnnouncedAt(study: ClinicalTrialsGovStudyRecord) {
  return (
    study.resultsSection?.statusModule?.resultsFirstPostDateStruct?.date ??
    study.protocolSection?.statusModule?.completionDateStruct?.date ??
    study.protocolSection?.statusModule?.primaryCompletionDateStruct?.date ??
    study.protocolSection?.statusModule?.lastUpdatePostDateStruct?.date ??
    study.protocolSection?.statusModule?.studyFirstSubmitDate
  );
}

export function buildClinicalTrialsGovBetaPayload(study: ClinicalTrialsGovStudyRecord): FdaClinicalTrialSourcePayload | null {
  const identification = study.protocolSection?.identificationModule;
  const sponsor = identification?.organization?.fullName;
  const condition = study.protocolSection?.conditionsModule?.conditions?.[0];
  const drug = firstDrugInterventionName(study);
  const summary = preferredSummary(study);
  const title = identification?.briefTitle ?? identification?.officialTitle;
  const nctId = identification?.nctId ?? CLINICAL_TRIALS_GOV_BETA_NCT_ID;

  if (!title || !sponsor || !drug || !condition || !summary) {
    return null;
  }

  const overallStatus = normalizeStudyStatus(study.protocolSection?.statusModule?.overallStatus);
  const hasResults = study.hasResults === true;

  return {
    source: {
      id: nctId,
      sourceMode: "live",
      title,
      publisher: sponsor,
      authority: "ClinicalTrials.gov API v2",
      url: `${CLINICAL_TRIALS_GOV_STUDY_URL_BASE}/${nctId}`,
      announcedAt: preferredAnnouncedAt(study),
    },
    program: {
      company: sponsor,
      drug,
      indication: condition,
    },
    clinicalResult: {
      phase: mapClinicalTrialsGovPhase(study.protocolSection?.designModule?.phases?.[0]),
      outcome: "pending",
      summary: `${summary} Registry status: ${overallStatus}. ${hasResults ? "ClinicalTrials.gov reports posted results for this study, but this beta path does not adjudicate efficacy direction from registry fields alone." : "ClinicalTrials.gov does not show posted results for this study in this beta path, so the record remains explicitly non-adjudicated."}`,
      tags: [
        "clinicaltrials-gov",
        "live-beta",
        hasResults ? "posted-results" : "results-not-posted",
        `registry-status:${overallStatus.replace(/\s+/g, "-")}`,
      ],
    },
  };
}

export async function fetchClinicalTrialsGovBetaPayloads(fetchImpl: typeof fetch = fetch) {
  const response = await fetchImpl(`${CLINICAL_TRIALS_GOV_API_BASE_URL}/${CLINICAL_TRIALS_GOV_BETA_NCT_ID}`, {
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Unable to load the ClinicalTrials.gov beta study (${response.status}).`);
  }

  const study = (await response.json()) as ClinicalTrialsGovStudyRecord;
  const payload = buildClinicalTrialsGovBetaPayload(study);

  return payload ? [payload] : [];
}