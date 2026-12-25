// Broker ⇄ carrier quotes (back-endApi src/modules/carrier-quotes). The price
// a carrier is paid per quintal to carry one load on one trip. Role-scoped:
//  - carrier: their own trips; broker { id, name }; their truck plate
//  - broker:  their own loads; carrier name and truck plate, the carrier's
//             phone only once the quote is accepted
//  - staff:   everything; staff answer for the carrier side
// The shipper's price is never in this shape. Decimals and ids arrive as strings.

import type { LoadStatus } from "@/features/loads/types";
import type { QuoteStatus } from "@/features/quotes/types";
import type { Trip, TripStatus } from "@/features/trips/types";

export type CarrierQuoteDirection = "broker_to_carrier" | "carrier_to_broker";

type LaneRef = { id: string; originCity: string; destinationCity: string };
type Party = { id: string; name: string; phone?: string };

export type CarrierQuote = {
  id: string;
  loadId: string;
  tripId: string;
  brokerId: string;
  ratePerQuintal: string;
  /** rate × the load's quintals */
  total: string;
  direction: CarrierQuoteDirection;
  status: QuoteStatus;
  parentQuoteId: string | null;
  createdBy: string;
  expiresAt: string;
  createdAt: string;
  respondedAt: string | null;
  load: {
    id: string;
    referenceNo: string;
    cargoDescription: string;
    cargoType: string | null;
    weightQuintal: string;
    status: LoadStatus;
    lane: LaneRef;
  };
  trip: {
    id: string;
    status: TripStatus;
    departureDate: string;
    /** The carrier's posted (asking) rate */
    ratePerQuintal: string;
    truckType: string | null;
    lane: LaneRef;
    truckPlate?: string;
  };
  /** Carrier (no phone) and staff */
  broker?: Party;
  /** Staff and broker (broker: phone only once accepted) */
  carrier?: Party;
};

/** One negotiation: a load on a trip, oldest offer first. */
export type CarrierQuoteChain = {
  key: string;
  loadId: string;
  tripId: string;
  quotes: CarrierQuote[];
  latest: CarrierQuote;
};

export type CarrierQuotesParams = {
  loadId?: string;
  tripId?: string;
  status?: QuoteStatus;
};

export type CarrierQuotesListResponse = {
  data: CarrierQuote[];
  total: number;
};

export type CreateCarrierQuoteInput = {
  tripId: string;
  loadId: string;
  /** Birr per quintal, max 2 decimals */
  ratePerQuintal: string;
};

export type CreateCarrierQuoteResult = {
  quote: CarrierQuote;
  /** True when the offer met the posted rate and the load went straight on */
  instantBooked: boolean;
  trip: Trip | null;
};

export type AcceptCarrierQuoteResult = {
  quote: CarrierQuote;
  trip: Trip;
};
