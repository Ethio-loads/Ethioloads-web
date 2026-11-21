import { apiClient } from "@/lib/api-client";
import type { QuotedLoadsResponse } from "./types";

/** GET /loads?scope=quoted — brokers only: every load they have quoted on. */
export async function listQuotedLoads(): Promise<QuotedLoadsResponse> {
  // The backend caps take at 100; the table pages through these in memory.
  const { data } = await apiClient.get<QuotedLoadsResponse>("/loads", {
    params: { scope: "quoted", take: 100 },
  });
  return data;
}
