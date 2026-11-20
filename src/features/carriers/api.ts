import { apiClient } from "@/lib/api-client";
import type {
  CarrierRow,
  CarriersListResponse,
  CarrierStatus,
  ListCarriersParams,
} from "./types";

export async function listCarriers(params: ListCarriersParams = {}): Promise<CarriersListResponse> {
  const { data } = await apiClient.get<CarriersListResponse>("/admin/carriers", { params });
  return data;
}

export async function setCarrierStatus(userId: string, status: CarrierStatus): Promise<CarrierRow> {
  const { data } = await apiClient.patch<{ data: CarrierRow }>(
    `/admin/carriers/${userId}/status`,
    { status },
  );
  return data.data;
}