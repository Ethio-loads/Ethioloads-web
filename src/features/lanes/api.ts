import { apiClient } from "@/lib/api-client";
import type {
  Lane,
  LanesListResponse,
  CreateLaneInput,
  CreateLaneResponse,
  UpdateLaneInput,
  SetLaneActiveResponse,
} from "./types";

export async function listLanes(params: {
  active?: "true" | "false";
  q?: string;
  take?: number;
  skip?: number;
} = {}): Promise<LanesListResponse> {
  const { data } = await apiClient.get<LanesListResponse>("/lanes", { params });
  return data;
}

export async function createLane(input: CreateLaneInput): Promise<Lane> {
  const { data } = await apiClient.post<CreateLaneResponse>("/lanes", input);
  return data.data;
}

export async function updateLane(id: string, input: UpdateLaneInput): Promise<Lane> {
  const { data } = await apiClient.patch<{ data: Lane }>(`/lanes/${id}`, input);
  return data.data;
}

export async function setLaneActive(id: string, active: boolean): Promise<SetLaneActiveResponse> {
  const { data } = await apiClient.patch<SetLaneActiveResponse>(`/lanes/${id}/active`, { active });
  return data;
}
