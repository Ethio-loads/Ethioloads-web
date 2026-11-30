import type { LoadStatus } from "@/features/loads/types";
import { addisToday, dayOf } from "@/features/trips/schemas";
import type { Trip, TripAllocation, TripStatus } from "@/features/trips/types";

// Display helpers only: the backend decides who may dispatch or move a load,
// and re-checks every action.

export const LOADING: TripStatus[] = ["open", "filling", "full"];
export const ON_THE_ROAD: TripStatus[] = ["dispatched", "in_transit"];

export const inStatus =
  (...statuses: TripStatus[]) =>
  (trip: Trip) =>
    statuses.includes(trip.status);

export const isLoadingTrip = inStatus(...LOADING);
export const isOnTheRoad = inStatus(...ON_THE_ROAD);

/**
 * Same chain as back-endApi loads/transitions.ts MOVEMENT_CHAIN: forward
 * only, skipping steps allowed, by staff or the carrier of the load's trip.
 * GET /loads/:id (which lists nextStatuses) is closed to carriers, so the
 * carrier portal works the options out from this copy; the backend still
 * re-checks every change on PATCH /loads/:id/status.
 */
const MOVEMENT_CHAIN: LoadStatus[] = ["dispatched", "picked_up", "in_transit", "delivered", "pod_received"];

export function nextMovementStatuses(status: string): LoadStatus[] {
  const step = MOVEMENT_CHAIN.indexOf(status as LoadStatus);
  return step === -1 ? [] : MOVEMENT_CHAIN.slice(step + 1);
}

/** Not delivered yet: the carrier still has to report on it. */
const STILL_MOVING = new Set<string>(["dispatched", "picked_up", "in_transit"]);
export const isStillMoving = (a: TripAllocation) => STILL_MOVING.has(a.load.status);

/** Has loads and its departure day has come: dispatch it when the truck leaves. */
export function readyToDispatch(trip: Trip, today = addisToday()) {
  return isLoadingTrip(trip) && trip.allocations.length > 0 && dayOf(trip.departureDate) <= today;
}

/** Still loading although its departure date has passed. */
export function departurePassed(trip: Trip, today = addisToday()) {
  return isLoadingTrip(trip) && dayOf(trip.departureDate) < today;
}

export const used = (t: Trip) => Number(t.capacity.used);
export const total = (t: Trip) => Number(t.capacity.total);
export const remaining = (t: Trip) => Number(t.capacity.remaining);
export const sum = (trips: Trip[], value: (t: Trip) => number) => trips.reduce((n, t) => n + value(t), 0);

export const tripLane = (t: Trip) => `${t.lane.originCity} → ${t.lane.destinationCity}`;
