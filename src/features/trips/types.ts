// Shapes returned by GET /trips and GET /trips/:id. The backend scopes fields
// by role (src/modules/trips/dto.ts), so role-specific fields are optional:
//  - staff:   everything
//  - carrier: own trips; no broker, platform fee or sell rate
//  - broker:  no carrier, truck plate or carrier payout; only own allocations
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
  /** Staff and carrier */
  truckPlate?: string;
  /** Staff only */
  carrier?: PartyRef;
  /** Σ cost share — what the platform owes the carrier. Staff and carrier. */
  costShareTotal?: string;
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
