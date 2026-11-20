import { apiClient } from "@/lib/api-client";
import type {
  AdminShippersResponse,
  CreateLoadInput,
  CreateLoadResponse,
  Load,
  LoadResponse,
  LoadsListParams,
  LoadsListResponse,
  ShipperOption,
  UpdateLoadStatusInput,
} from "./types";

export async function listLoads(params: LoadsListParams = {}): Promise<LoadsListResponse> {
  const { data } = await apiClient.get<LoadsListResponse>("/loads", { params });
  return data;
}

export async function getLoad(id: string): Promise<Load> {
  const { data } = await apiClient.get<LoadResponse>(`/loads/${id}`);
  return data.data;
}

export async function createLoad(input: CreateLoadInput): Promise<CreateLoadResponse["data"]> {
  const { data } = await apiClient.post<CreateLoadResponse>("/loads", input);
  return data.data;
}

/** A7: by-hand status change; responds with the updated, role-scoped load. */
export async function updateLoadStatus(id: string, input: UpdateLoadStatusInput): Promise<Load> {
  const { data } = await apiClient.patch<LoadResponse>(`/loads/${id}/status`, input);
  return data.data;
}

/** Active shippers for the admin's "post for" picker. GET /admin/shippers is admin-only. */
export async function listShipperOptions(): Promise<ShipperOption[]> {
  const { data } = await apiClient.get<AdminShippersResponse>("/admin/shippers", {
    params: { take: 100 },
  });
  return data.data
    .filter((row) => row.user.active)
    .map((row) => ({ id: row.user.id, name: row.user.name, phone: row.user.phone }));
}
