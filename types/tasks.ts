export type TaskGroup = "Today" | "This Week" | "Later";
export type TaskPriority = "Critical" | "High" | "Medium" | "Low";

export interface TaskOrigin {
  departmentId: "fda";
  workflowId: "clinical-trial-results" | "regulatory-pathway-mapping";
  sourceId: string;
  recordId: string;
  programId?: string;
  entityIds?: string[];
  normalizedRecordIds?: string[];
  findingId?: string;
  sourceTitle: string;
  publisher: string;
  sourceAuthority?: string;
  headline: string;
  company: string;
  drug: string;
  indication: string;
  phase: string;
  outcome?: string;
  signal?: string;
  announcedAt: string;
}

export interface Task {
  id: string;
  title: string;
  detail: string;
  priority: TaskPriority;
  group: TaskGroup;
  completed: boolean;
  dueLabel: string;
  createdAt: string;
  origin?: TaskOrigin;
}

export interface TaskDraft {
  title: string;
  detail: string;
  priority: TaskPriority;
  group: TaskGroup;
  dueLabel: string;
  origin?: TaskOrigin;
}
