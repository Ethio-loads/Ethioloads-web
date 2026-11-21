"use client";

import { useQuery } from "@tanstack/react-query";
import { listQuotedLoads } from "./api";

export function useQuotedLoads() {
  return useQuery({
    // Under the ["loads"] root (see features/loads/hooks.ts), so sending a
    // quote, counter or allocation — which invalidate ["loads"] — refreshes it.
    queryKey: ["loads", "list", "quoted"],
    queryFn: listQuotedLoads,
  });
}
