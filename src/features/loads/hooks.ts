"use client";

import { useQuery } from "@tanstack/react-query";
import { getLoad, listLoads } from "./api";

const LOADS_KEY = ["loads"] as const;

export function useLoads() {
  return useQuery({
    queryKey: LOADS_KEY,
    // The backend caps take at 100; the table pages through these in memory.
    queryFn: () => listLoads({ take: 100 }),
  });
}

export function useLoad(id: string | null) {
  return useQuery({
    queryKey: [...LOADS_KEY, id],
    queryFn: () => getLoad(id!),
    enabled: id !== null,
  });
}
