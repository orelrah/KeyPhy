import { getFdaWorkspaceSnapshot, promoteFdaFindingById } from "@/services/fda/fda-application-service";
import type { DepartmentId, FindingRecord, ServiceResult } from "@/types/platform";

export function listFindingRecords(departmentId?: DepartmentId): ServiceResult<FindingRecord[]> {
  if (departmentId && departmentId !== "fda") {
    return { ok: true, data: [] };
  }

  const snapshot = getFdaWorkspaceSnapshot();
  return snapshot.ok ? { ok: true, data: snapshot.data.promotedFindings } : { ok: false, error: snapshot.error };
}

export function saveFindingRecord(record: FindingRecord): ServiceResult<FindingRecord> {
  const snapshot = promoteFdaFindingById(record.id);

  if (!snapshot.ok) {
    return snapshot;
  }

  const finding = snapshot.data.promotedFindings.find((item) => item.id === record.id);
  return finding ? { ok: true, data: finding } : { ok: false, error: "The promoted FDA finding could not be reloaded." };
}