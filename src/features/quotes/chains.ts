import type { Quote, QuoteChain } from "./types";

/**
 * Group a load's quotes into one chain per broker (the backend allows only
 * one chain per broker per load). Pure display grouping — the backend decides
 * who may act; the UI only uses this to lay the panel out.
 *
 * Quotes arrive oldest first; chains are ordered by when the broker first quoted.
 */
export function groupQuoteChains(quotes: Quote[]): QuoteChain[] {
  const byBroker = new Map<string, Quote[]>();
  for (const quote of quotes) {
    const chain = byBroker.get(quote.brokerId);
    if (chain) chain.push(quote);
    else byBroker.set(quote.brokerId, [quote]);
  }

  return [...byBroker.entries()].map(([brokerId, chainQuotes]) => ({
    brokerId,
    broker: chainQuotes.find((q) => q.broker)?.broker,
    quotes: chainQuotes,
    latest: chainQuotes[chainQuotes.length - 1],
  }));
}
