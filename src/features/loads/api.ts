import { apiClient } from "@/lib/api-client";
import type { Load, LoadResponse, LoadsListParams, LoadsListResponse } from "./types";

export async function listLoads(params: LoadsListParams = {}): Promise<LoadsListResponse> {
  const { data } = await apiClient.get<LoadsListResponse>("/loads", { params });
  return data;
}

export async function getLoad(id: string): Promise<Load> {
  const { data } = await apiClient.get<LoadResponse>(`/loads/${id}`);
  return data.data;
}
