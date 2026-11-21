import { apiClient } from "@/lib/api-client";
import type { DashboardSummary } from "./types";

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await apiClient.get<{ data: DashboardSummary }>("/dashboard/summary");
  return data.data;
}
