import type { FdaPathwayStageStatus, FdaRequiredDocumentStatus, FdaVerificationDecisionStatus, TrialOutcome, TrialPhase } from "@/types/fda";

export interface FdaClinicalTrialSourcePayload {
  source: {
    id: string;
    sourceMode: "staged" | "live";
    title: string;
    publisher: string;
    authority?: string;
    url?: string;
    announcedAt?: string;
  };
  program: {
    company: string;
    drug: string;
    indication: string;
  };
  clinicalResult: {
    phase: TrialPhase;
    outcome: TrialOutcome;
    summary: string;
    tags: string[];
  };
}

export interface FdaClinicalTrialResultsSourcePort {
  listClinicalTrialResults(): Promise<FdaClinicalTrialSourcePayload[]>;
}

export interface FdaRegulatoryRequiredDocumentPayload {
  name: string;
  status: FdaRequiredDocumentStatus;
  summary: string;
}

export interface FdaRegulatoryPathwaySourcePayload {
  source: {
    id: string;
    title: string;
    publisher: string;
    authority?: string;
    url?: string;
    announcedAt?: string;
  };
  program: {
    company: string;
    drug: string;
    indication: string;
  };
  pathwayAssessment: {
    summary: string;
    tags: string[];
    stage: {
      title: string;
      status: FdaPathwayStageStatus;
    };
    requiredDocuments: FdaRegulatoryRequiredDocumentPayload[];
    openQuestions: string[];
    verification: {
      status: FdaVerificationDecisionStatus;
      rationale: string;
    };
  };
}

export interface FdaRegulatoryPathwaySourcePort {
  listRegulatoryPathwayItems(): FdaRegulatoryPathwaySourcePayload[];
}