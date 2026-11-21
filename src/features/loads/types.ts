// Shapes returned by GET /loads and GET /loads/:id. The backend scopes fields
// by role (src/modules/loads/dto.ts), so role-specific fields are optional.
// Decimals and ids arrive as strings.

export type LoadStatus =
  | "posted"
  | "quoted"
  | "booked"
  | "allocated"
  | "dispatched"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "pod_received"
  | "invoiced"
  | "settled"
  | "cancelled"
  | "rejected";

export type PayStatus = "unpaid" | "partial" | "paid";

export type PartyRef = {
  id: string;
  name: string;
  phone: string;
};

export type LoadLane = {
  id: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number | null;
  corridor: string | null;
};

export type LoadAllocation = {
  id?: string;
  allocatedQuintal: string;
  costShare: string | null;
  platformFee: string | null;
};

export type LoadTrip = {
  id?: string;
  truckPlate?: string;
  departureDate: string;
  status: string;
  carrier?: PartyRef;
};

export type StatusEvent = {
  status: LoadStatus;
  location: string | null;
  note: string | null;
  changedBy: string;
  at: string;
};

/**
 * A broker looking at a load they haven't won (GET /loads?scope=market, and
 * GET /loads/:id on an open load) gets the reduced marketplace view
 * (toMarketLoadDto): only id, referenceNo, status, cargo, weight, createdAt
 * and lane. Every other field below is then absent.
 */
export type Load = {
  id: string;
  referenceNo: string;
  status: LoadStatus;
  cargoDescription: string;
  cargoType: string | null;
  weightQuintal: string;
  postedVia?: string;
  createdAt: string;
  lane: LoadLane;
  sellRate?: string | null;
  shipperPayStatus?: PayStatus;
  shipperPaidAmount?: string;
  shipper?: PartyRef;
  broker?: PartyRef | null;
  quoteCount?: number;
  allocation?: LoadAllocation | null;
  trip?: LoadTrip | null;
  /** Only on GET /loads/:id */
  statusHistory?: StatusEvent[];
  /**
   * Only on GET /loads/:id (A7): the by-hand status changes the current user
   * may make right now, decided by the backend. Empty = nothing to do.
   */
  nextStatuses?: LoadStatus[];
};

/** Body for PATCH /loads/:id/status (A7). */
export type UpdateLoadStatusInput = {
  status: LoadStatus;
  location?: string;
  note?: string;
};

/**
 * "mine" (default): your own loads; for a broker, only loads they won.
 * "market": loads still open for quotes (no broker, posted or quoted).
 */
export type LoadsScope = "mine" | "market";

export type LoadsListParams = {
  scope?: LoadsScope;
  status?: LoadStatus;
  laneId?: string;
  take?: number;
  skip?: number;
};

export type LoadsListResponse = {
  data: Load[];
  total: number;
  take: number;
  skip: number;
};

export type LoadResponse = {
  data: Load;
};

/**
 * Body for POST /loads. No brokerId: a load posted from the web goes to the
 * marketplace open for quotes; the price (sellRate) is set when a quote is
 * accepted. Decimals are sent as strings.
 */
export type CreateLoadInput = {
  shipperId: string;
  laneId: string;
  cargoDescription: string;
  cargoType?: string;
  weightQuintal: string;
  /** "agent" when staff post for a shipper, "app" when the shipper posts. */
  postedVia: "agent" | "app";
};

/** POST /loads returns the created row (not the role-scoped DTO). */
export type CreateLoadResponse = {
  data: { id: string; referenceNo: string; status: LoadStatus };
};

/** A shipper the admin can post a load for (from GET /admin/shippers). */
export type ShipperOption = {
  id: string;
  name: string;
  phone: string;
};

export type AdminShippersResponse = {
  data: Array<{
    userId: string;
    user: { id: string; name: string; phone: string; active: boolean };
  }>;
  total: number;
};
