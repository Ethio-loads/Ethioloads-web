import { apiClient } from "@/lib/api-client";
import type {
  Lane,
  LanesListResponse,
  CreateLaneInput,
  CreateLaneResponse,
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