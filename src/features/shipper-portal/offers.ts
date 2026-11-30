import type { Load, LoadStatus } from "@/features/loads/types";
import { groupQuoteChains } from "@/features/quotes/chains";
import type { Quote, QuoteChain } from "@/features/quotes/types";

// Display helpers only: the backend decides who may counter, accept or cancel,
// and re-checks every action.

export const ON_THE_ROAD: LoadStatus[] = ["dispatched", "picked_up", "in_transit"];
export const DELIVERED: LoadStatus[] = ["delivered", "pod_received", "invoiced", "settled"];
export const CLOSED: LoadStatus[] = ["cancelled", "rejected"];
/** A broker won it; waiting for it to be put on a truck and leave. */
export const BOOKED: LoadStatus[] = ["booked", "allocated"];

/** Still in the marketplace: no broker has won it (mirrors the backend rule). */
export function isOpenForQuotes(load: Load) {
  return (load.status === "posted" || load.status === "quoted") && !load.broker;
}

/**
 * Where a load's quotes stand, for the shipper:
 *  - your_turn: at least one broker's latest offer is waiting for an answer
 *  - waiting:   every live negotiation is with the brokers (you countered)
 *  - no_quotes: open, but no broker has quoted yet
 *  - closed:    no live offer left (e.g. all expired)
 *  - loading:   it has quotes, but they haven't been fetched yet
 */
export type OfferState = "your_turn" | "waiting" | "no_quotes" | "closed" | "loading";

export const offerLabel: Record<OfferState, string> = {
  your_turn: "Your turn",
  waiting: "Waiting for brokers",
  no_quotes: "No quotes yet",
  closed: "No live offers",
  loading: "Loading…",
};

export type OfferSummary = {
  load: Load;
  chains: QuoteChain[];
  /** Brokers whose latest offer the shipper should answer */
  toAnswer: QuoteChain[];
  /** The lowest offer among toAnswer */
  best: Quote | null;
  state: OfferState;
};

const live = (chain: QuoteChain) => chain.latest.status === "offered";

/** `quotes` is undefined while a load's quotes are still being fetched. */
export function summarizeOffers(load: Load, quotes: Quote[] | undefined): OfferSummary {
  const chains = groupQuoteChains(quotes ?? []);
  const toAnswer = chains.filter((c) => live(c) && c.latest.direction === "broker_to_shipper");
  const waiting = chains.filter((c) => live(c) && c.latest.direction === "shipper_to_broker");
  const best = toAnswer.reduce<Quote | null>(
    (low, c) => (!low || Number(c.latest.amount) < Number(low.amount) ? c.latest : low),
    null,
  );

  const state: OfferState =
    quotes === undefined && (load.quoteCount ?? 0) > 0
      ? "loading"
      : toAnswer.length > 0 ? "your_turn" : waiting.length > 0 ? "waiting" : chains.length === 0 ? "no_quotes" : "closed";

  return { load, chains, toAnswer, best, state };
}
