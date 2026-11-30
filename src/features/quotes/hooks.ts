"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { acceptQuote, counterQuote, createQuote, listLoadQuotes } from "./api";
import type { QuoteAmountInput } from "./types";

/** Exported so lists that fetch several loads' quotes share this cache. */
export const quotesKey = (loadId: string | null) => ["quotes", loadId] as const;

// Same root key as features/loads/hooks.ts: invalidating it refreshes the
// loads list and every load detail (status, quoteCount, broker, sellRate).
const LOADS_KEY = ["loads"] as const;

export function useLoadQuotes(loadId: string | null) {
  return useQuery({
    queryKey: quotesKey(loadId),
    queryFn: () => listLoadQuotes(loadId!),
    enabled: loadId !== null,
  });
}

/** After any quote change, refetch this load's quotes and the load itself. */
function useRefreshAfterQuoteChange(loadId: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: quotesKey(loadId) });
    queryClient.invalidateQueries({ queryKey: LOADS_KEY });
  };
}

export function useCreateQuote(loadId: string) {
  const refresh = useRefreshAfterQuoteChange(loadId);
  return useMutation({
    mutationFn: (input: QuoteAmountInput) => createQuote(loadId, input),
    onSuccess: refresh,
  });
}

export function useCounterQuote(loadId: string) {
  const refresh = useRefreshAfterQuoteChange(loadId);
  return useMutation({
    mutationFn: ({ quoteId, ...input }: QuoteAmountInput & { quoteId: string }) =>
      counterQuote(loadId, quoteId, input),
    onSuccess: refresh,
  });
}

export function useAcceptQuote(loadId: string) {
  const refresh = useRefreshAfterQuoteChange(loadId);
  return useMutation({
    mutationFn: (quoteId: string) => acceptQuote(loadId, quoteId),
    // Refresh on error too: a 409 usually means someone else just answered
    // or accepted, so the panel should show the new state.
    onSettled: refresh,
  });
}
