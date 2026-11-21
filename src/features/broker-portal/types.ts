import type { Load } from "@/features/loads/types";
import type { QuoteDirection, QuoteStatus } from "@/features/quotes/types";

/**
 * The broker's own latest quote on a load (GET /loads?scope=quoted).
 * Never another broker's: the backend filters quotes by the caller.
 */
export type MyQuote = {
  id: string;
  amount: string;
  direction: QuoteDirection;
  status: QuoteStatus;
  createdBy: string;
  createdAt: string;
};

/**
 * A load the broker has quoted on: the full broker view when they won it,
 * otherwise the reduced marketplace view (see the Load type), plus myQuote.
 */
export type QuotedLoad = Load & { myQuote: MyQuote | null };

export type QuotedLoadsResponse = {
  data: QuotedLoad[];
  total: number;
  take: number;
  skip: number;
};

/**
 * Where a negotiation stands, for the broker:
 *  - your_turn: the shipper countered; the broker should reply
 *  - waiting:   the broker's offer is with the shipper
 *  - won:       the shipper accepted the broker's quote
 *  - lost:      another broker's quote was accepted
 *  - closed:    the load left the market another way (e.g. cancelled)
 */
export type NegotiationState = "your_turn" | "waiting" | "won" | "lost" | "closed";
