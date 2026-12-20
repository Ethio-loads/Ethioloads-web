"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  acceptCarrierQuote,
  counterCarrierQuote,
  createCarrierQuote,
  listCarrierQuotes,
  rejectCarrierQuote,
} from "./api";
import type { CarrierQuote, CarrierQuoteChain, CarrierQuotesParams, CreateCarrierQuoteInput } from "./types";

const CARRIER_QUOTES_KEY = ["carrier-quotes"] as const;
// Same roots as features/trips and features/loads: an acceptance allocates.
const TRIPS_KEY = ["trips"] as const;
const LOADS_KEY = ["loads"] as const;

export function useCarrierQuotes(params: CarrierQuotesParams, enabled = true) {
  return useQuery({
    queryKey: [...CARRIER_QUOTES_KEY, params],
    queryFn: () => listCarrierQuotes(params),
    enabled,
  });
}

/**
 * Group quotes into negotiations by following parent links: a quote with no
 * parent starts a chain, a counter joins its parent's chain. (A withdrawn
 * chain and a later one on the same truck stay separate.) Input is oldest
 * first, so each chain is too.
 */
export function groupCarrierQuoteChains(quotes: CarrierQuote[]): CarrierQuoteChain[] {
  const chainOf = new Map<string, CarrierQuote[]>();
  const chains: CarrierQuote[][] = [];
  for (const q of quotes) {
    const parentChain = q.parentQuoteId ? chainOf.get(q.parentQuoteId) : undefined;
    const chain = parentChain ?? [];
    if (!parentChain) chains.push(chain);
    chain.push(q);
    chainOf.set(q.id, chain);
  }
  return chains.map((list) => ({
    key: list[0].id,
    loadId: list[0].loadId,
    tripId: list[0].tripId,
    quotes: list,
    latest: list[list.length - 1],
  }));
}

function useRefresh() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: CARRIER_QUOTES_KEY });
    queryClient.invalidateQueries({ queryKey: TRIPS_KEY });
    queryClient.invalidateQueries({ queryKey: LOADS_KEY });
  };
}

export function useCreateCarrierQuote() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: CreateCarrierQuoteInput) => createCarrierQuote(input),
    onSuccess: refresh,
  });
}

export function useCounterCarrierQuote() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (v: { tripId: string; quoteId: string; ratePerQuintal: string }) =>
      counterCarrierQuote(v.tripId, v.quoteId, v.ratePerQuintal),
    onSettled: refresh,
  });
}

export function useAcceptCarrierQuote() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (v: { tripId: string; quoteId: string }) => acceptCarrierQuote(v.tripId, v.quoteId),
    // Refresh on error too: a 409 usually means the truck filled up or the
    // other side just answered.
    onSettled: refresh,
  });
}

export function useRejectCarrierQuote() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (v: { tripId: string; quoteId: string }) => rejectCarrierQuote(v.tripId, v.quoteId),
    onSettled: refresh,
  });
}
