import type { TaskDraft } from "@/types/tasks";

export type TrialPhase = "Preclinical" | "Phase 1" | "Phase 2" | "Phase 3" | "Unknown";
export type TrialOutcome = "positive" | "mixed" | "negative" | "pending";
export type FdaSignal = "accelerating" | "watch" | "at-risk";
export type FdaProgramStatus = "advancing" | "monitor" | "blocked";
export type FdaSourceCategory = "clinical-update" | "regulatory-update" | "company-update";
export type FdaConfidence = "high" | "medium" | "low";
export type FdaWorkflowId = "clinical-trial-results" | "regulatory-pathway-mapping";
export type FdaWorkflowSourceMode = "staged" | "live";
export type FdaFindingStatus = "draft" | "promoted";
export type FdaNormalizedRecordType = "clinical-trial-result" | "regulatory-pathway-brief";
export type FdaOpenQuestionStatus = "open";
export type FdaPathwayStageStatus = "completed" | "active" | "pending" | "uncertain";
export type FdaRequiredDocumentStatus = "required" | "likely-required" | "planned";
export type FdaVerificationDecisionStatus = "supported" | "needs-review" | "inconclusive";
export type FdaVerificationTargetType = "finding" | "pathway-stage" | "required-document";
export type FdaEvidenceFragmentKind = "summary" | "pathway-stage" | "required-document" | "verification-note";

export interface StagedClinicalTrialSourceItem {
  id: string;
  title: string;
  publisher: string;
  authority?: string;
  url?: string;
  company: string;
  drug: string;
  indication: string;
  phase: TrialPhase;
  outcome: TrialOutcome;
  announcedAt: string;
  summary: string;
  tags: string[];
}

export interface StagedRegulatoryRequiredDocumentItem {
  name: string;
  status: FdaRequiredDocumentStatus;
  summary: string;
}

export interface StagedRegulatoryPathwaySourceItem {
  id: string;
  title: string;
  publisher: string;
  authority?: string;
  url?: string;
  company: string;
  drug: string;
  indication: string;
  announcedAt: string;
  summary: string;
  stageTitle: string;
  stageStatus: FdaPathwayStageStatus;
  requiredDocuments: StagedRegulatoryRequiredDocumentItem[];
  openQuestions: string[];
  verificationStatus: FdaVerificationDecisionStatus;
  verificationRationale: string;
  tags: string[];
}

export interface FdaCanonicalProgramIdentity {
  id: string;
  company: string;
  drug: string;
  indication: string;
  currentPhase?: TrialPhase;
  latestOutcome?: TrialOutcome;
  latestSignal?: FdaSignal;
  latestStatus?: FdaProgramStatus;
  sourceIds: string[];
  workflowIds: FdaWorkflowId[];
  lastUpdatedAt: string;
}

export interface FdaRawSource {
  id: string;
  workflowId: FdaWorkflowId;
  programId: string;
  sourceMode: FdaWorkflowSourceMode;
  sourceCategory: FdaSourceCategory;
  title: string;
  sourceAuthority: string;
  company: string;
  drug: string;
  indication: string;
  announcedAt?: string;
  url?: string;
  summary?: string;
  tags: string[];
  capturedAt: string;
  pinnedAt?: string;
}

export interface FdaEvidenceFragment {
  id: string;
  workflowId: FdaWorkflowId;
  programId: string;
  rawSourceId: string;
  kind: FdaEvidenceFragmentKind;
  excerpt: string;
  sourceTitle: string;
  sourceAuthority: string;
  sourceUrl?: string;
  sourceDate?: string;
  locator?: string;
}

export interface FdaNormalizedRecord {
  id: string;
  workflowId: FdaWorkflowId;
  programId: string;
  type: FdaNormalizedRecordType;
  title: string;
  summary: string;
  evidenceFragmentIds: string[];
  rawSourceIds: string[];
  phase?: TrialPhase;
  outcome?: TrialOutcome;
  signal?: FdaSignal;
  confidence?: FdaConfidence;
  announcedAt?: string;
  stageTitle?: string;
  stageStatus?: FdaPathwayStageStatus;
  tags: string[];
}

export interface FdaFinding {
  id: string;
  workflowId: FdaWorkflowId;
  programId: string;
  normalizedRecordIds: string[];
  title: string;
  claim: string;
  relevance: "high" | "medium" | "low";
  signal?: FdaSignal;
  confidence?: FdaConfidence;
  status: FdaFindingStatus;
  ambiguityNotes: string[];
  weakInferenceNote?: string;
  createdAt: string;
  promotedAt?: string;
}

export interface FdaOpenQuestion {
  id: string;
  workflowId: FdaWorkflowId;
  programId: string;
  normalizedRecordIds: string[];
  question: string;
  status: FdaOpenQuestionStatus;
  createdAt: string;
  pathwayStageId?: string;
  requiredDocumentId?: string;
}

export interface FdaPathwayStage {
  id: string;
  workflowId: "regulatory-pathway-mapping";
  programId: string;
  title: string;
  status: FdaPathwayStageStatus;
  summary: string;
  normalizedRecordIds: string[];
  evidenceFragmentIds: string[];
  sourceIds: string[];
}

export interface FdaRequiredDocument {
  id: string;
  workflowId: "regulatory-pathway-mapping";
  programId: string;
  name: string;
  status: FdaRequiredDocumentStatus;
  summary: string;
  pathwayStageId?: string;
  normalizedRecordIds: string[];
  evidenceFragmentIds: string[];
  sourceIds: string[];
}

export interface FdaVerificationDecision {
  id: string;
  workflowId: FdaWorkflowId;
  programId: string;
  targetType: FdaVerificationTargetType;
  targetId: string;
  status: FdaVerificationDecisionStatus;
  rationale: string;
  normalizedRecordIds: string[];
  evidenceFragmentIds: string[];
  decidedAt: string;
}

export interface FdaWorkflowRun {
  id: string;
  workflowId: FdaWorkflowId;
  sourceMode: FdaWorkflowSourceMode;
  status: "completed" | "failed";
  startedAt: string;
  completedAt?: string;
  sourceIds: string[];
  normalizedRecordIds: string[];
  warningMessages: string[];
  summaryTitle: string;
}

export interface FdaTaskLinkReference {
  id: string;
  taskId: string;
  workflowId: FdaWorkflowId;
  programId: string;
  sourceId?: string;
  findingId?: string;
  normalizedRecordIds: string[];
  createdAt: string;
}

export interface FdaKernelState {
  canonicalPrograms: FdaCanonicalProgramIdentity[];
  rawSources: FdaRawSource[];
  evidenceFragments: FdaEvidenceFragment[];
  normalizedRecords: FdaNormalizedRecord[];
  findings: FdaFinding[];
  openQuestions: FdaOpenQuestion[];
  pathwayStages: FdaPathwayStage[];
  requiredDocuments: FdaRequiredDocument[];
  verificationDecisions: FdaVerificationDecision[];
  workflowRuns: FdaWorkflowRun[];
  taskLinks: FdaTaskLinkReference[];
  updatedAt?: string;
}

export interface FdaKernelMetrics {
  canonicalProgramCount: number;
  rawSourceCount: number;
  evidenceFragmentCount: number;
  normalizedRecordCount: number;
  draftFindingCount: number;
  promotedFindingCount: number;
  openQuestionCount: number;
  pathwayStageCount: number;
  requiredDocumentCount: number;
  verificationDecisionCount: number;
}

export interface ClinicalTrialResultRecord {
  id: string;
  normalizedRecordId: string;
  sourceId: string;
  findingId: string;
  verificationDecisionId: string;
  findingStatus: FdaFindingStatus;
  verificationStatus: FdaVerificationDecisionStatus;
  verificationRationale?: string;
  programId: string;
  company: string;
  drug: string;
  indication: string;
  phase: TrialPhase;
  outcome: TrialOutcome;
  signal: FdaSignal;
  confidence: FdaConfidence;
  headline: string;
  summary: string;
  announcedAt: string;
  questions: string[];
  ambiguity: string[];
  weakInferenceNote?: string;
  tags: string[];
  sourceTitle: string;
  sourceAuthority: string;
  sourceUrl?: string;
}

export interface FollowUpTaskSuggestion extends TaskDraft {
  id: string;
  workflowId: FdaWorkflowId;
  sourceId: string;
  findingId: string;
  recordId: string;
  normalizedRecordIds: string[];
  programId: string;
  rationale: string;
}

export interface FdaRegulatorySourceView {
  id: string;
  title: string;
  sourceAuthority: string;
  announcedAt?: string;
  url?: string;
  summary?: string;
}

export interface FdaRegulatoryPathwayView {
  programId: string;
  company: string;
  drug: string;
  indication: string;
  sources: FdaRegulatorySourceView[];
  stages: FdaPathwayStage[];
  requiredDocuments: FdaRequiredDocument[];
  openQuestions: FdaOpenQuestion[];
  verificationDecisions: FdaVerificationDecision[];
}

export interface FdaWorkflowSlice {
  workflowId: FdaWorkflowId;
  summaryTitle: string;
  rawSources: FdaRawSource[];
  evidenceFragments: FdaEvidenceFragment[];
  normalizedRecords: FdaNormalizedRecord[];
  findings: FdaFinding[];
  openQuestions: FdaOpenQuestion[];
  pathwayStages: FdaPathwayStage[];
  requiredDocuments: FdaRequiredDocument[];
  verificationDecisions: FdaVerificationDecision[];
  canonicalPrograms: FdaCanonicalProgramIdentity[];
  warningMessages: string[];
}