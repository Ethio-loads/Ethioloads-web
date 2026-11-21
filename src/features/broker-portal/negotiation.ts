import { addisToday, dayOf } from "@/features/trips/schemas";
import type { Load, LoadStatus } from "@/features/loads/types";
import type { NegotiationState, QuotedLoad } from "./types";

// Display helpers only: the backend decides who may quote, counter, allocate
// or pull off, and re-checks every action.

const OPEN_STATUSES: LoadStatus[] = ["posted", "quoted"];

export const ON_THE_ROAD: LoadStatus[] = ["dispatched", "picked_up", "in_transit"];
export const DELIVERED: LoadStatus[] = ["delivered", "pod_received", "invoiced", "settled"];
export const CLOSED: LoadStatus[] = ["cancelled", "rejected"];

export function negotiationState(load: QuotedLoad): NegotiationState {
  const quote = load.myQuote;
  if (quote?.status === "accepted") return "won";
  if (quote?.status === "rejected") return "lost";
  if (quote?.status === "offered" && OPEN_STATUSES.includes(load.status)) {
    return quote.direction === "shipper_to_broker" ? "your_turn" : "waiting";
  }
  return "closed";
}

export const negotiationLabel: Record<NegotiationState, string> = {
  your_turn: "Your turn",
  waiting: "Waiting for shipper",
  won: "Won",
  lost: "Lost",
  closed: "Closed",
};

/**
 * Whether the broker can open the load's detail: GET /loads/:id answers
 * a broker only for loads they won or loads still open for quotes.
 */
export function canOpenQuotedLoad(load: QuotedLoad) {
  const state = negotiationState(load);
  return state === "won" || state === "your_turn" || state === "waiting";
}

/** Booked, not on a trip yet: the broker should put it on one. */
export function needsTrip(load: Load) {
  return load.status === "booked" && !load.trip;
}

/**
 * On a trip that hasn't left although its departure date has passed: the
 * broker may now pull the load off (A5 rule; the backend enforces it).
 */
export function departurePassed(load: Load) {
  return (
    load.status === "allocated" &&
    !!load.trip &&
    load.trip.status !== "dispatched" &&
    dayOf(load.trip.departureDate) < addisToday()
  );
}
