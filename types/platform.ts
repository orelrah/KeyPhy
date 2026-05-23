import type { ClinicalTrialResultRecord, FdaConfidence, FdaSignal, FdaSourceCategory, FollowUpTaskSuggestion, TrialOutcome, TrialPhase } from "@/types/fda";

export type DepartmentId = "fda";
export type WorkflowId = "clinical-trial-results" | "regulatory-pathway-mapping";
export type SourceMode = "staged" | "live";
export type RunStatus = "idle" | "running" | "completed" | "failed";
export type WorkflowAction = "review-results" | "map-pathway" | "save-source" | "save-finding" | "create-task";
export type SourceType = "staged" | "live";
export type FindingType = "trial-outcome" | "competitive-signal" | "indication-shift" | "follow-up";
export type FindingRelevance = "high" | "medium" | "low";
export type MemoryEntityType = "company" | "drug" | "indication" | "program";

export interface StructuredSummary {
  title: string;
  overview: string;
  keyPoints: string[];
  risks: string[];
  implications: string[];
}

export interface SourceRecord {
  id: string;
  departmentId: DepartmentId;
  workflowId: WorkflowId;
  title: string;
  publisher: string;
  sourceAuthority?: string;
  announcedAt: string;
  sourceType: SourceType;
  url?: string;
  company: string;
  drug: string;
  indication: string;
  phase?: TrialPhase;
  outcome?: TrialOutcome;
  programId?: string;
  entityIds?: string[];
  sourceCategory?: FdaSourceCategory;
  summary?: string;
  tags?: string[];
  savedAt?: string;
}

export interface FindingDraft {
  id: string;
  departmentId: DepartmentId;
  sourceId: string;
  recordId: string;
  programId?: string;
  entityIds?: string[];
  evidenceSourceIds?: string[];
  normalizedRecordIds?: string[];
  evidenceFragmentIds?: string[];
  type: FindingType;
  title: string;
  insight: string;
  relevance: FindingRelevance;
  signal?: FdaSignal;
  confidence?: FdaConfidence;
  ambiguityNotes?: string[];
  weakInferenceNote?: string;
  verificationDecisionId?: string;
  verificationStatus?: "supported" | "needs-review" | "inconclusive";
  verificationRationale?: string;
  sourceTitle?: string;
  sourceAuthority?: string;
  sourceUrl?: string;
}

export interface FindingRecord extends FindingDraft {
  savedAt: string;
}

export interface DepartmentMemoryEntry {
  id: string;
  departmentId: DepartmentId;
  entityType: MemoryEntityType;
  entityValue: string;
  note: string;
  entityId?: string;
  sourceId?: string;
  recordId?: string;
  programId?: string;
  createdAt: string;
}

export interface WorkflowWarning {
  code: "MISSING_SOURCE_DATA" | "NORMALIZATION_FAILURE" | "RUN_PERSISTENCE_UNAVAILABLE";
  message: string;
  sourceId?: string;
}

export interface OrchestratorRequest {
  departmentId: DepartmentId;
  workflowId: WorkflowId;
  sourceMode: SourceMode;
  userIntent: WorkflowAction;
  query?: string;
  filters?: {
    indication?: string[];
    companies?: string[];
    phases?: string[];
  };
  payload?: Record<string, unknown>;
}

export interface WorkflowRunResult {
  summary: StructuredSummary;
  records: ClinicalTrialResultRecord[];
  sourceRefs: SourceRecord[];
  suggestedFindings: FindingDraft[];
  suggestedTasks: FollowUpTaskSuggestion[];
  kernel: {
    metrics: {
      sourceCount: number;
      recordCount: number;
      findingCount: number;
      programCount: number;
      evidenceCount: number;
    };
  };
  warnings: WorkflowWarning[];
}

export interface OrchestratorRun {
  id: string;
  sessionId: string;
  departmentId: DepartmentId;
  workflowId: WorkflowId;
  status: RunStatus;
  startedAt: string;
  completedAt?: string;
  request: OrchestratorRequest;
  output?: WorkflowRunResult;
  errorMessage?: string;
}

export interface WorkflowDefinition {
  departmentId: DepartmentId;
  workflowId: WorkflowId;
  label: string;
  run(request: OrchestratorRequest): WorkflowRunResult;
}

export interface FdaKernelState {
  sources: SourceRecord[];
  findings: FindingRecord[];
  memory: DepartmentMemoryEntry[];
  runs: OrchestratorRun[];
  updatedAt?: string;
}

export type ServiceResult<T> = { ok: true; data: T; warning?: string } | { ok: false; error: string };