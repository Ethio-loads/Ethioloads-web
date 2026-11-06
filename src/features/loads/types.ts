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

export type Load = {
  id: string;
  referenceNo: string;
  status: LoadStatus;
  cargoDescription: string;
  cargoType: string | null;
  weightQuintal: string;
  postedVia: string;
  createdAt: string;
  lane: LoadLane;
  sellRate: string | null;
  shipperPayStatus: PayStatus;
  shipperPaidAmount: string;
  shipper?: PartyRef;
  broker?: PartyRef | null;
  quoteCount?: number;
  allocation?: LoadAllocation | null;
  trip: LoadTrip | null;
  /** Only on GET /loads/:id */
  statusHistory?: StatusEvent[];
};

export type LoadsListParams = {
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
