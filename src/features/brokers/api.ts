import { apiClient } from "@/lib/api-client";
import type {
  BrokerRow,
  BrokersListResponse,
  ListBrokersParams,
  BrokerStatus,
} from "./types";

export async function listBrokers(params: ListBrokersParams = {}): Promise<BrokersListResponse> {
  const { data } = await apiClient.get<BrokersListResponse>("/admin/brokers", { params });
  return data;
}

export async function approveBroker(userId: string): Promise<BrokerRow> {
  const { data } = await apiClient.patch<{ data: BrokerRow }>(
    `/admin/brokers/${userId}/approve`,
  );
  return data.data;
}

export async function suspendBroker(userId: string): Promise<BrokerRow> {
  const { data } = await apiClient.patch<{ data: BrokerRow }>(
    `/admin/brokers/${userId}/suspend`,
  );
  return data.data;
}

export async function reactivateBroker(userId: string): Promise<BrokerRow> {
  const { data } = await apiClient.patch<{ data: BrokerRow }>(
    `/admin/brokers/${userId}/reactivate`,
  );
  return data.data;
}

// Re-export for convenience
export type { BrokerStatus };