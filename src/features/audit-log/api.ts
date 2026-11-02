import { apiClient } from "@/lib/api-client";
import type { AuditListResponse, ListAuditParams } from "./types";

export async function listAudit(params: ListAuditParams = {}): Promise<AuditListResponse> {
  const { data } = await apiClient.get<AuditListResponse>("/admin/audit-log", { params });
  return data;
}