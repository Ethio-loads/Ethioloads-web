import { apiClient } from "@/lib/api-client";
import type { CommsEntry, CommsListResponse, CreateCommsInput } from "./types";

export async function listComms(loadId: string): Promise<CommsListResponse> {
  const { data } = await apiClient.get<CommsListResponse>(`/loads/${loadId}/comms`, {
    params: { take: 100 },
  });
  return data;
}

export async function createComms(loadId: string, input: CreateCommsInput): Promise<CommsEntry> {
  const { data } = await apiClient.post<{ data: CommsEntry }>(`/loads/${loadId}/comms`, input);
  return data.data;
}
