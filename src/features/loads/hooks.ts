"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createLoad, getLoad, listLoads, listShipperOptions } from "./api";
import type { CreateLoadInput } from "./types";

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

export function useCreateLoad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateLoadInput) => createLoad(input),
    onSuccess: () => {
      // Refresh the list so the new load appears immediately.
      queryClient.invalidateQueries({ queryKey: LOADS_KEY });
    },
  });
}

/** Only admins can list shippers; pass enabled=false for everyone else. */
export function useShipperOptions(enabled: boolean) {
  return useQuery({
    queryKey: ["shipper-options"],
    queryFn: listShipperOptions,
    enabled,
  });
}
