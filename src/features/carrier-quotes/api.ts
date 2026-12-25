import { apiClient } from "@/lib/api-client";
import type {
  AcceptCarrierQuoteResult,
  CarrierQuote,
  CarrierQuotesListResponse,
  CarrierQuotesParams,
  CreateCarrierQuoteInput,
  CreateCarrierQuoteResult,
} from "./types";

/** GET /trips/carrier-quotes — scoped by role on the backend. */
export async function listCarrierQuotes(params: CarrierQuotesParams = {}): Promise<CarrierQuote[]> {
  const { data } = await apiClient.get<CarrierQuotesListResponse>("/trips/carrier-quotes", {
    params: { ...params, take: 200 },
  });
  return data.data;
}

/** POST /trips/:id/carrier-quotes — at or above the posted rate it books at once. */
export async function createCarrierQuote({
  tripId,
  ...body
}: CreateCarrierQuoteInput): Promise<CreateCarrierQuoteResult> {
  const { data } = await apiClient.post<{ data: CreateCarrierQuoteResult }>(
    `/trips/${tripId}/carrier-quotes`,
    body,
  );
  return data.data;
}

export async function counterCarrierQuote(
  tripId: string,
  quoteId: string,
  ratePerQuintal: string,
): Promise<CarrierQuote> {
  const { data } = await apiClient.post<{ data: CarrierQuote }>(
    `/trips/${tripId}/carrier-quotes/${quoteId}/counter`,
    { ratePerQuintal },
  );
  return data.data;
}

/** The backend puts the load on the truck at this rate in the same transaction. */
export async function acceptCarrierQuote(tripId: string, quoteId: string): Promise<AcceptCarrierQuoteResult> {
  const { data } = await apiClient.post<{ data: AcceptCarrierQuoteResult }>(
    `/trips/${tripId}/carrier-quotes/${quoteId}/accept`,
  );
  return data.data;
}

/** Decline the other side's offer, or withdraw your own. */
export async function rejectCarrierQuote(tripId: string, quoteId: string): Promise<CarrierQuote> {
  const { data } = await apiClient.post<{ data: CarrierQuote }>(
    `/trips/${tripId}/carrier-quotes/${quoteId}/reject`,
  );
  return data.data;
}
