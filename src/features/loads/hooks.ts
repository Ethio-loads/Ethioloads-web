"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createLoad, getLoad, listLoads, listShipperOptions, updateLoadStatus } from "./api";
import type { CreateLoadInput, LoadsScope, UpdateLoadStatusInput } from "./types";

const LOADS_KEY = ["loads"] as const;
// Same key as features/trips/hooks.ts: a load's move can change its trip's status.
const TRIPS_KEY = ["trips"] as const;

export function useLoads(scope: LoadsScope = "mine") {
  return useQuery({
    // Under LOADS_KEY so every invalidateQueries({ queryKey: ["loads"] }) —
    // e.g. after a quote is sent — refreshes both lists.
    queryKey: [...LOADS_KEY, "list", scope],
    // The backend caps take at 100; the table pages through these in memory.
    queryFn: () => listLoads({ scope, take: 100 }),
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

export function useUpdateLoadStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateLoadStatusInput) => updateLoadStatus(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LOADS_KEY });
      queryClient.invalidateQueries({ queryKey: TRIPS_KEY });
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
