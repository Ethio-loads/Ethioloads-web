"use client";

import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { useLoads } from "@/features/loads/hooks";
import { listLoadQuotes } from "@/features/quotes/api";
import { quotesKey } from "@/features/quotes/hooks";
import { isOpenForQuotes, summarizeOffers, type OfferSummary } from "./offers";

/**
 * The shipper's loads (GET /loads, scoped to them by the backend) plus, for
 * each load still open for quotes, where its offers stand.
 *
 * GET /loads has no quote details, so this fetches /loads/:id/quotes for
 * every open load that has quotes. A shipper has few open loads at a time,
 * so this stays a handful of requests. The cache keys are the quotes
 * feature's own, so accepting or countering in the load detail refreshes
 * these too.
 */
export function useShipperOffers() {
  const loads = useLoads("mine");
  const open = useMemo(() => (loads.data?.data ?? []).filter(isOpenForQuotes), [loads.data]);
  const withQuotes = open.filter((l) => (l.quoteCount ?? 0) > 0);

  const quotes = useQueries({
    queries: withQuotes.map((load) => ({
      queryKey: quotesKey(load.id),
      queryFn: () => listLoadQuotes(load.id),
    })),
  });

  const byLoad = new Map(withQuotes.map((load, i) => [load.id, quotes[i]?.data]));
  const offers: OfferSummary[] = open.map((load) => summarizeOffers(load, byLoad.get(load.id)));
  const quoteError = quotes.find((q) => q.isError)?.error ?? null;

  return {
    loads,
    /** One entry per open load, in the loads list's order */
    offers,
    offersLoading: loads.isLoading || quotes.some((q) => q.isLoading),
    quoteError,
  };
}
