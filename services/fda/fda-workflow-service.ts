import { buildClinicalTrialResultsSlice, buildRegulatoryPathwaySlice } from "@/services/fda/fda-intelligence-kernel";
import { clinicalTrialResultsSourcePort } from "@/services/fda/fda-live-clinical-source-port";
import { stagedRegulatoryPathwaySourcePort } from "@/services/fda/fda-staged-source-ports";
import type { FdaWorkflowId, FdaWorkflowSlice } from "@/types/fda";

export async function executeFdaWorkflow(workflowId: FdaWorkflowId): Promise<FdaWorkflowSlice> {
  if (workflowId === "clinical-trial-results") {
    return buildClinicalTrialResultsSlice(await clinicalTrialResultsSourcePort.listClinicalTrialResults());
  }

  return buildRegulatoryPathwaySlice(stagedRegulatoryPathwaySourcePort.listRegulatoryPathwayItems());
}

export const fdaWorkflowIds: FdaWorkflowId[] = ["clinical-trial-results", "regulatory-pathway-mapping"];