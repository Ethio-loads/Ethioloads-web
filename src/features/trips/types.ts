// Shapes returned by GET /trips and GET /trips/:id. The backend scopes fields
// by role (src/modules/trips/dto.ts), so role-specific fields are optional:
//  - staff:   everything
//  - carrier: own trips; no broker, platform fee or sell rate
//  - broker:  carrier name and truck plate; the carrier's phone only once they
//             have a deal on the trip; no carrier payout; only own allocations
// Decimals and ids arrive as strings.

export type TripStatus =
  | "open"
  | "filling"
  | "full"
  | "dispatched"
  | "in_transit"
  | "completed"
  | "cancelled";

export type PartyRef = {
  id: string;
  name: string;
  phone: string;
};

/**
 * The trip's carrier. Staff always get the phone; a broker gets it only once
 * they have a deal on the trip (a load on it, or an accepted carrier quote).
 */
export type TripCarrier = {
  id: string;
  name: string;
  phone?: string;
};

export type TripLane = {
  id: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number | null;
  corridor: string | null;
};

export type TripCapacity = {
  total: string;
  used: string;
  remaining: string;
};

export type TripAllocation = {
  id: string;
  allocatedQuintal: string;
  costShare: string | null;
  /** Staff and the owning broker only */
  platformFee?: string | null;
  createdAt: string;
  load: {
    id: string;
    referenceNo: string;
    status: string;
    /** Staff only */
    weightQuintal?: string;
  };
  /** Staff only */
  broker?: PartyRef;
};

export type PayStatus = "unpaid" | "partial" | "paid";

/**
 * Created when the trip is dispatched (A6): amount = Σ cost share. Status,
 * method, paidAmount and paidAt are updated by settlement (Person B).
 */
export type TripPayout = {
  amount: string;
  status: PayStatus;
  paidAmount: string;
  paidAt: string | null;
  /** Staff only */
  id?: string;
  /** Staff only */
  method?: "cash" | "telebirr" | "bank" | null;
};

export type Trip = {
  id: string;
  status: TripStatus;
  truckType: string | null;
  departureDate: string;
  dispatchedAt: string | null;
  ratePerQuintal: string;
  createdAt: string;
  lane: TripLane;
  capacity: TripCapacity;
  allocations: TripAllocation[];
  /** Staff, carrier and broker */
  truckPlate?: string;
  /** Staff and broker (phone: see TripCarrier) */
  carrier?: TripCarrier;
  /** Σ cost share — what the platform owes the carrier. Staff and carrier. */
  costShareTotal?: string;
  /** Staff and carrier; null until dispatched */
  payout?: TripPayout | null;
};

export type TripsListParams = {
  status?: TripStatus;
  laneId?: string;
  take?: number;
  skip?: number;
};

export type TripsListResponse = {
  data: Trip[];
  total: number;
  take: number;
  skip: number;
};

export type TripResponse = {
  data: Trip;
};

/**
 * Body for POST /trips. carrierId is required for staff and left out for a
 * carrier (the backend takes it from the token). Decimals are sent as strings;
 * departureDate is YYYY-MM-DD and may not be before today in Addis Ababa.
 */
export type CreateTripInput = {
  carrierId?: string;
  laneId: string;
  truckPlate: string;
  truckType?: string;
  capacityQuintal: string;
  departureDate: string;
  ratePerQuintal: string;
};

/**
 * Body for POST /trips/:id/allocate. Only the load is chosen: the backend sets
 * quintals (the load's full weight), cost share and platform fee, and creates
 * the broker charge. Responds with the updated, role-scoped trip.
 */
export type AllocateLoadInput = {
  tripId: string;
  loadId: string;
};

/**
 * Body for POST /trips/:id/pull-off. Staff may pull a load off any time
 * before dispatch; the load's broker only after the departure date.
 */
export type PullOffLoadInput = {
  tripId: string;
  loadId: string;
  note?: string;
};

/** A carrier the admin can create a trip for (from GET /admin/carriers). */
export type CarrierOption = {
  id: string;
  name: string;
  phone: string;
};

export type AdminCarriersResponse = {
  data: Array<{
    userId: string;
    status: "active" | "inactive" | "blacklisted";
    user: { id: string; name: string; phone: string; active: boolean };
  }>;
  total: number;
};
