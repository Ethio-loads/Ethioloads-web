import { apiClient } from "@/lib/api-client";
import type {
  AcceptQuoteResponse,
  AcceptQuoteResult,
  Quote,
  QuoteAmountInput,
  QuoteResponse,
  QuotesListResponse,
} from "./types";

/** GET /loads/:id/quotes — scoped by role on the backend. */
export async function listLoadQuotes(loadId: string): Promise<Quote[]> {
  const { data } = await apiClient.get<QuotesListResponse>(`/loads/${loadId}/quotes`);
  return data.data;
}

/** POST /loads/:id/quotes — a broker's first offer on an open load. */
export async function createQuote(loadId: string, input: QuoteAmountInput): Promise<Quote> {
  const { data } = await apiClient.post<QuoteResponse>(`/loads/${loadId}/quotes`, input);
  return data.data;
}

/** POST /loads/:id/quotes/:quoteId/counter — answer the latest offer in a chain. */
export async function counterQuote(
  loadId: string,
  quoteId: string,
  input: QuoteAmountInput,
): Promise<Quote> {
  const { data } = await apiClient.post<QuoteResponse>(
    `/loads/${loadId}/quotes/${quoteId}/counter`,
    input,
  );
  return data.data;
}

/**
 * POST /loads/:id/quotes/:quoteId/accept — A3. The backend does the whole
 * accept in one transaction (winner accepted, others rejected, load booked);
 * the browser only asks for it.
 */
export async function acceptQuote(loadId: string, quoteId: string): Promise<AcceptQuoteResult> {
  const { data } = await apiClient.post<AcceptQuoteResponse>(
    `/loads/${loadId}/quotes/${quoteId}/accept`,
  );
  return data.data;
}
