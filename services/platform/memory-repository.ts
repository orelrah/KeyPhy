import type { DepartmentId, DepartmentMemoryEntry, ServiceResult } from "@/types/platform";

export function listDepartmentMemory(departmentId?: DepartmentId): ServiceResult<DepartmentMemoryEntry[]> {
  if (departmentId && departmentId !== "fda") {
    return { ok: true, data: [] };
  }

  return { ok: true, data: [] };
}

export function saveDepartmentMemoryEntry(entry: DepartmentMemoryEntry): ServiceResult<DepartmentMemoryEntry> {
  return { ok: true, data: entry };
}