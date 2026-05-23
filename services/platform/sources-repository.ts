import { getFdaWorkspaceSnapshot, pinFdaSource } from "@/services/fda/fda-application-service";
import type { DepartmentId, ServiceResult, SourceRecord } from "@/types/platform";

export function listSourceRecords(departmentId?: DepartmentId): ServiceResult<SourceRecord[]> {
  if (departmentId && departmentId !== "fda") {
    return { ok: true, data: [] };
  }

  const snapshot = getFdaWorkspaceSnapshot();
  return snapshot.ok ? { ok: true, data: snapshot.data.pinnedSources } : { ok: false, error: snapshot.error };
}

export function saveSourceRecord(record: SourceRecord): ServiceResult<SourceRecord> {
  const snapshot = pinFdaSource(record.id);

  if (!snapshot.ok) {
    return snapshot;
  }

  const source = snapshot.data.pinnedSources.find((item) => item.id === record.id);
  return source ? { ok: true, data: source } : { ok: false, error: "The pinned FDA source could not be reloaded." };
}