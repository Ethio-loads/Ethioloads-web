"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary } from "./api";

export function useDashboardSummary(enabled = true) {
  return useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: getDashboardSummary,
    enabled,
    // Ops keep this page open; refresh in the background every minute.
    refetchInterval: 60_000,
  });
}
