// Shape of GET /dashboard/summary (back-endApi src/modules/dashboard/service.ts).
// Staff only. Decimals and ids arrive as strings; dates as ISO strings or
// "YYYY-MM-DD" for trip departure days.

import type { Load, LoadStatus } from "@/features/loads/types";
import type { TripStatus } from "@/features/trips/types";

type LaneRef = { originCity: string; destinationCity: string };

export type DashboardAlert =
  | {
      type: "trip_missed_departure";
      tripId: string;
      truckPlate: string;
      carrierName: string;
      departureDate: string;
      status: TripStatus;
      lane: LaneRef;
    }
  | {
      type: "trip_departing";
      tripId: string;
      truckPlate: string;
      departureDate: string;
      when: "today" | "tomorrow";
      remainingQuintal: string;
      lane: LaneRef;
    }
  | { type: "brokers_pending"; count: number; names: string[] }
  | { type: "carrier_payouts_due"; count: number; amount: string }
  | { type: "broker_charges_due"; count: number; amount: string };

export type LaneCapacity = {
  laneId: string;
  originCity: string;
  destinationCity: string;
  corridor: string | null;
  distanceKm: number | null;
  /** Trips still loading (open, filling, full) */
  trips: number;
  capacityQuintal: string;
  allocatedQuintal: string;
  /** Next departure day on or after today, if any */
  nextDeparture: string | null;
};

/** A live load plus the first problem the backend found with it. */
export type LiveLoad = Load & { exception: string | null };

export type ActivityEvent = {
  id: string;
  load: { id: string; referenceNo: string };
  status: LoadStatus;
  location: string | null;
  note: string | null;
  changedBy: string;
  at: string;
};

export type DashboardSummary = {
  generatedAt: string;
  stats: {
    loads: {
      active: number;
      byStatus: Record<
        "posted" | "quoted" | "booked" | "allocated" | "dispatched" | "picked_up" | "in_transit",
        number
      >;
      payloadQuintal: string;
      createdThisWeek: number;
      createdLastWeek: number;
    };
    trips: {
      live: number;
      byStatus: Record<"open" | "filling" | "full" | "dispatched" | "in_transit", number>;
      loadingCapacityQuintal: string;
      loadingAllocatedQuintal: string;
      departingSoon: number;
      departingSoonFreeQuintal: string;
    };
    brokersPending: number;
    /** Admins only; null for agents and dispatchers */
    settlement: {
      carrierPayoutCount: number;
      carrierPayoutsDue: string;
      brokerChargeCount: number;
      brokerChargesDue: string;
    } | null;
  };
  lanes: LaneCapacity[];
  alerts: DashboardAlert[];
  liveLoads: { data: LiveLoad[]; total: number };
  recentActivity: ActivityEvent[];
};
