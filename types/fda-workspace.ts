import type { ClinicalTrialResultRecord, FdaKernelMetrics, FdaRegulatoryPathwayView, FollowUpTaskSuggestion } from "@/types/fda";
import type { FindingDraft, FindingRecord, SourceRecord, StructuredSummary } from "@/types/platform";
import type { Task } from "@/types/tasks";

export interface FdaClinicalWorkspaceView {
  summary: StructuredSummary;
  records: ClinicalTrialResultRecord[];
  sourceRefs: SourceRecord[];
  suggestedFindings: FindingDraft[];
  suggestedTasks: FollowUpTaskSuggestion[];
  warnings: string[];
}

export interface FdaPathwayWorkspaceView {
  summary: StructuredSummary;
  pathways: FdaRegulatoryPathwayView[];
  warnings: string[];
}

export interface FdaWorkspaceSnapshot {
  summary: StructuredSummary;
  clinical: FdaClinicalWorkspaceView;
  pathway: FdaPathwayWorkspaceView;
  pinnedSources: SourceRecord[];
  promotedFindings: FindingRecord[];
  linkedTasks: Task[];
  metrics: FdaKernelMetrics;
  runHistoryCount: number;
  warnings: string[];
}