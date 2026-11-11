import { apiClient } from "@/lib/api-client";
import type { ListShippersParams, ShippersListResponse } from "./types";

export async function listShippers(params: ListShippersParams = {}): Promise<ShippersListResponse> {
  const { data } = await apiClient.get<ShippersListResponse>("/admin/shippers", { params });
  return data;
}