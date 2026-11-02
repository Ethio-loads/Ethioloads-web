"use client";

import { useQuery } from "@tanstack/react-query";
import { listAudit } from "./api";
import type { ListAuditParams } from "./types";

export function useAuditLog(params: ListAuditParams = {}) {
  return useQuery({
    queryKey: ["audit-log", params],
    queryFn: () => listAudit(params),
    staleTime: 30_000,
  });
}