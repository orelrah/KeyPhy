import { stagedClinicalTrialResults } from "@/data/mock/fda-clinical-results";
import { stagedRegulatoryPathwayMapping } from "@/data/mock/fda-regulatory-pathway";
import type {
  FdaClinicalTrialResultsSourcePort,
  FdaClinicalTrialSourcePayload,
  FdaRegulatoryPathwaySourcePayload,
  FdaRegulatoryPathwaySourcePort,
} from "@/services/fda/fda-source-ports";

function mapStagedClinicalTrialSource(item: (typeof stagedClinicalTrialResults)[number]): FdaClinicalTrialSourcePayload {
  return {
    source: {
      id: item.id,
      sourceMode: "staged",
      title: item.title,
      publisher: item.publisher,
      authority: item.authority,
      url: item.url,
      announcedAt: item.announcedAt,
    },
    program: {
      company: item.company,
      drug: item.drug,
      indication: item.indication,
    },
    clinicalResult: {
      phase: item.phase,
      outcome: item.outcome,
      summary: item.summary,
      tags: item.tags,
    },
  };
}

function mapStagedRegulatoryPathwaySource(item: (typeof stagedRegulatoryPathwayMapping)[number]): FdaRegulatoryPathwaySourcePayload {
  return {
    source: {
      id: item.id,
      title: item.title,
      publisher: item.publisher,
      authority: item.authority,
      url: item.url,
      announcedAt: item.announcedAt,
    },
    program: {
      company: item.company,
      drug: item.drug,
      indication: item.indication,
    },
    pathwayAssessment: {
      summary: item.summary,
      tags: item.tags,
      stage: {
        title: item.stageTitle,
        status: item.stageStatus,
      },
      requiredDocuments: item.requiredDocuments.map((document) => ({
        name: document.name,
        status: document.status,
        summary: document.summary,
      })),
      openQuestions: [...item.openQuestions],
      verification: {
        status: item.verificationStatus,
        rationale: item.verificationRationale,
      },
    },
  };
}

export const stagedClinicalTrialResultsSourcePort: FdaClinicalTrialResultsSourcePort = {
  async listClinicalTrialResults() {
    return stagedClinicalTrialResults.map(mapStagedClinicalTrialSource);
  },
};

export const stagedRegulatoryPathwaySourcePort: FdaRegulatoryPathwaySourcePort = {
  listRegulatoryPathwayItems() {
    return stagedRegulatoryPathwayMapping.map(mapStagedRegulatoryPathwaySource);
  },
};