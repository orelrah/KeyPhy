import { listFdaWorkflowRuns } from "@/services/fda/fda-kernel-repository";
import type { DepartmentId, OrchestratorRun, ServiceResult } from "@/types/platform";

function toCompatRun(run: ReturnType<typeof listFdaWorkflowRuns>[number]): OrchestratorRun {
  return {
    id: run.id,
    sessionId: "session-fda",
    departmentId: "fda",
    workflowId: run.workflowId,
    status: run.status,
    startedAt: run.startedAt,
    completedAt: run.completedAt,
    request: {
      departmentId: "fda",
      workflowId: run.workflowId,
      sourceMode: "staged",
      userIntent: run.workflowId === "clinical-trial-results" ? "review-results" : "map-pathway",
    },
  };
}

export function listWorkflowRuns(departmentId?: DepartmentId): ServiceResult<OrchestratorRun[]> {
  if (departmentId && departmentId !== "fda") {
    return { ok: true, data: [] };
  }

  return {
    ok: true,
    data: listFdaWorkflowRuns().map(toCompatRun),
  };
}

export function saveWorkflowRun(run: OrchestratorRun): ServiceResult<OrchestratorRun> {
  return { ok: true, data: run };
}