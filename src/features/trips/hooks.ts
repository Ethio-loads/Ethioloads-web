"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createTrip, getTrip, listCarrierOptions, listTrips } from "./api";
import type { CreateTripInput } from "./types";

const TRIPS_KEY = ["trips"] as const;

export function useTrips() {
  return useQuery({
    queryKey: TRIPS_KEY,
    // The backend caps take at 100; the table pages through these in memory.
    queryFn: () => listTrips({ take: 100 }),
  });
}

export function useTrip(id: string | null) {
  return useQuery({
    queryKey: [...TRIPS_KEY, id],
    queryFn: () => getTrip(id!),
    enabled: id !== null,
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTripInput) => createTrip(input),
    onSuccess: () => {
      // Refresh the list so the new trip appears immediately.
      queryClient.invalidateQueries({ queryKey: TRIPS_KEY });
    },
  });
}

/** Only admins can list carriers; pass enabled=false for everyone else. */
export function useCarrierOptions(enabled: boolean) {
  return useQuery({
    queryKey: ["carrier-options"],
    queryFn: listCarrierOptions,
    enabled,
  });
}
