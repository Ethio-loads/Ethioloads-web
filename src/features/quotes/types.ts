// Shapes returned by the quote endpoints under /loads/:id/quotes. The backend
// scopes them by role (back-endApi src/modules/quotes/dto.ts):
//  - broker:  only their own quotes, no `broker` block
//  - shipper: every quote, broker { id, name }
//  - staff:   every quote, broker { id, name, phone }
// Decimals and ids arrive as strings.

import type { LoadStatus } from "@/features/loads/types";

export type QuoteStatus = "offered" | "countered" | "accepted" | "rejected" | "expired";

export type QuoteDirection = "broker_to_shipper" | "shipper_to_broker";

export type QuoteBroker = {
  id: string;
  name: string;
  /** Staff only */
  phone?: string;
};

export type Quote = {
  id: string;
  loadId: string;
  brokerId: string;
  amount: string;
  direction: QuoteDirection;
  status: QuoteStatus;
  /** The offer this one answers; null for a broker's first quote. */
  parentQuoteId: string | null;
  /** Role of whoever made the offer, e.g. "broker", "shipper", "agent". */
  createdBy: string;
  createdAt: string;
  respondedAt: string | null;
  /** Shipper and staff only */
  broker?: QuoteBroker;
};

/** One broker's negotiation on a load: their quotes, oldest first. */
export type QuoteChain = {
  brokerId: string;
  broker?: QuoteBroker;
  quotes: Quote[];
  /** The newest quote — the only one that can be countered or accepted. */
  latest: Quote;
};

export type QuoteAmountInput = {
  /** Birr, max 2 decimals. Sent as a string so no precision is lost. */
  amount: string;
};

export type QuotesListResponse = {
  data: Quote[];
};

export type QuoteResponse = {
  data: Quote;
};

export type AcceptQuoteResult = {
  quote: Quote;
  load: {
    id: string;
    status: LoadStatus;
    brokerId: string | null;
    sellRate: string | null;
  };
};

export type AcceptQuoteResponse = {
  data: AcceptQuoteResult;
};
