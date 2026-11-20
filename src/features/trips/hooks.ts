"use client";

import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import {
  allocateLoad,
  createTrip,
  dispatchTrip,
  getTrip,
  listCarrierOptions,
  listTrips,
  pullOffLoad,
} from "./api";
import type { AllocateLoadInput, CreateTripInput, PullOffLoadInput } from "./types";

const TRIPS_KEY = ["trips"] as const;
// Same key as features/loads/hooks.ts: an allocation changes the load too.
const LOADS_KEY = ["loads"] as const;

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

/**
 * Trips a load could go on: open or filling, on the load's lane. Two requests
 * because the list filters by one status at a time; asking by status keeps
 * old completed trips from pushing open ones past the 100-row page.
 */
export function useOpenTripsOnLane(laneId: string | null) {
  return useQuery({
    queryKey: [...TRIPS_KEY, "open-on-lane", laneId],
    queryFn: async () => {
      const [open, filling] = await Promise.all([
        listTrips({ laneId: laneId!, status: "open", take: 100 }),
        listTrips({ laneId: laneId!, status: "filling", take: 100 }),
      ]);
      return [...open.data, ...filling.data].sort(
        (a, b) => a.departureDate.localeCompare(b.departureDate) || Number(a.id) - Number(b.id),
      );
    },
    enabled: laneId !== null,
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

function refreshTripsAndLoads(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: TRIPS_KEY });
  queryClient.invalidateQueries({ queryKey: LOADS_KEY });
}

export function useAllocateLoad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AllocateLoadInput) => allocateLoad(input),
    onSuccess: () => refreshTripsAndLoads(queryClient),
  });
}

export function usePullOffLoad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PullOffLoadInput) => pullOffLoad(input),
    onSuccess: () => refreshTripsAndLoads(queryClient),
  });
}

export function useDispatchTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tripId: string) => dispatchTrip(tripId),
    onSuccess: () => refreshTripsAndLoads(queryClient),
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
