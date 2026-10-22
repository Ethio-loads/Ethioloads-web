// SAMPLE DATA: lanes, trips and loads. Trip fill, allocations and status
// history are derived from the loads so every page agrees. "Today" is 10 Oct 2026.

import { brokerRef, carrierRef, shipperRef, type PartyRef } from "./parties";

// ---------------------------------------------------------------- lanes

export type Lane = {
  id: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number;
  corridor: string;
  active: boolean;
};

export const lanes: Lane[] = [
  { id: "L1", originCity: "Djibouti Port", destinationCity: "Addis Ababa", distanceKm: 860, corridor: "A1 via Galafi", active: true },
  { id: "L2", originCity: "Djibouti Port", destinationCity: "Mojo Dry Port", distanceKm: 780, corridor: "A1 via Galafi", active: true },
  { id: "L3", originCity: "Berbera Port", destinationCity: "Dire Dawa", distanceKm: 420, corridor: "Via Togochale", active: true },
  { id: "L4", originCity: "Addis Ababa", destinationCity: "Hawassa", distanceKm: 275, corridor: "Via Ziway–Shashemene", active: true },
  { id: "L5", originCity: "Hawassa", destinationCity: "Djibouti Port", distanceKm: 1135, corridor: "Via Mojo Dry Port", active: true },
  { id: "L6", originCity: "Addis Ababa", destinationCity: "Mekelle", distanceKm: 780, corridor: "Via Dessie", active: true },
  { id: "L7", originCity: "Addis Ababa", destinationCity: "Bahir Dar", distanceKm: 565, corridor: "Via Debre Markos", active: true },
  { id: "L8", originCity: "Adama", destinationCity: "Dire Dawa", distanceKm: 330, corridor: "Via Awash", active: false },
];

export function laneById(id: string) {
  const lane = lanes.find((l) => l.id === id);
  if (!lane) throw new Error(`Unknown sample lane ${id}`);
  return lane;
}

// ---------------------------------------------------------------- trips

export type TripStatus =
  | "open"
  | "filling"
  | "full"
  | "dispatched"
  | "in_transit"
  | "completed"
  | "cancelled";

type TripSeed = {
  ref: string;
  carrier: string;
  laneId: string;
  truckPlate: string;
  truckType: string;
  capacityQ: number;
  /** ETB the carrier is paid per quintal carried */
  ratePerQuintal: number;
  departureDate: string;
  status: TripStatus;
  dispatchedAt?: string;
};

const tripSeeds: TripSeed[] = [
  { ref: "TR-000120", carrier: "CR-2035", laneId: "L1", truckPlate: "ET-41902", truckType: "Sinotruk trailer", capacityQ: 400, ratePerQuintal: 520, departureDate: "2026-10-03", status: "completed", dispatchedAt: "2026-10-03T04:30:00Z" },
  { ref: "TR-000121", carrier: "CR-2040", laneId: "L1", truckPlate: "ET-60455", truckType: "Isuzu NPR", capacityQ: 300, ratePerQuintal: 510, departureDate: "2026-10-06", status: "cancelled" },
  { ref: "TR-000124", carrier: "CR-2014", laneId: "L5", truckPlate: "ET-90214", truckType: "Isuzu FSR", capacityQ: 250, ratePerQuintal: 640, departureDate: "2026-10-05", status: "completed", dispatchedAt: "2026-10-05T03:15:00Z" },
  { ref: "TR-000126", carrier: "CR-2011", laneId: "L1", truckPlate: "ET-12380", truckType: "Sinotruk trailer", capacityQ: 400, ratePerQuintal: 520, departureDate: "2026-10-08", status: "in_transit", dispatchedAt: "2026-10-08T05:00:00Z" },
  { ref: "TR-000127", carrier: "CR-2020", laneId: "L4", truckPlate: "ET-55128", truckType: "Isuzu FSR", capacityQ: 200, ratePerQuintal: 210, departureDate: "2026-10-09", status: "in_transit", dispatchedAt: "2026-10-09T04:40:00Z" },
  { ref: "TR-000129", carrier: "CR-2031", laneId: "L2", truckPlate: "ET-30877", truckType: "Sinotruk trailer", capacityQ: 400, ratePerQuintal: 470, departureDate: "2026-10-10", status: "dispatched", dispatchedAt: "2026-10-10T03:50:00Z" },
  { ref: "TR-000128", carrier: "CR-2011", laneId: "L1", truckPlate: "ET-12345", truckType: "Sinotruk trailer", capacityQ: 400, ratePerQuintal: 520, departureDate: "2026-10-10", status: "filling" },
  { ref: "TR-000131", carrier: "CR-2026", laneId: "L3", truckPlate: "ET-77310", truckType: "Mercedes Actros", capacityQ: 300, ratePerQuintal: 300, departureDate: "2026-10-11", status: "full" },
  { ref: "TR-000134", carrier: "CR-2014", laneId: "L5", truckPlate: "ET-90214", truckType: "Isuzu FSR", capacityQ: 250, ratePerQuintal: 640, departureDate: "2026-10-12", status: "filling" },
  { ref: "TR-000137", carrier: "CR-2020", laneId: "L4", truckPlate: "ET-55128", truckType: "Isuzu FSR", capacityQ: 200, ratePerQuintal: 210, departureDate: "2026-10-12", status: "filling" },
  { ref: "TR-000136", carrier: "CR-2035", laneId: "L7", truckPlate: "ET-41955", truckType: "Sinotruk trailer", capacityQ: 400, ratePerQuintal: 380, departureDate: "2026-10-13", status: "open" },
  { ref: "TR-000139", carrier: "CR-2031", laneId: "L6", truckPlate: "ET-30877", truckType: "Sinotruk trailer", capacityQ: 400, ratePerQuintal: 450, departureDate: "2026-10-15", status: "open" },
  { ref: "TR-000140", carrier: "CR-2026", laneId: "L2", truckPlate: "ET-77342", truckType: "Container chassis", capacityQ: 350, ratePerQuintal: 470, departureDate: "2026-10-14", status: "open" },
];

// ---------------------------------------------------------------- loads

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

export type QuoteStatus = "offered" | "countered" | "accepted" | "rejected" | "expired";

export type Quote = {
  id: string;
  broker: PartyRef;
  /** Total ETB offered to the shipper */
  amount: number;
  status: QuoteStatus;
  at: string;
};

export type StatusEvent = {
  status: LoadStatus;
  at: string;
  by: string;
  note?: string;
};

export type Load = {
  id: string;
  ref: string;
  shipper: PartyRef;
  /** Winning broker; null until the shipper accepts a quote */
  broker: PartyRef | null;
  lane: Lane;
  cargo: string;
  cargoType: string;
  weightQ: number;
  /** Total ETB the shipper pays the broker (accepted quote) */
  sellRate: number | null;
  shipperPayStatus: PayStatus;
  status: LoadStatus;
  postedVia: "app" | "agent";
  postedAt: string;
  tripRef: string | null;
  quotes: Quote[];
  history: StatusEvent[];
  exception?: string;
};

type QuoteSeed = [brokerCode: string, perQ: number, status: QuoteStatus];

type LoadSeed = {
  ref: string;
  shipper: string;
  laneId: string;
  cargo: string;
  cargoType: string;
  weightQ: number;
  status: LoadStatus;
  postedAt: string;
  tripRef?: string;
  quotes: QuoteSeed[];
  shipperPayStatus?: PayStatus;
  postedVia?: "app" | "agent";
  exception?: string;
};

const loadSeeds: LoadSeed[] = [
  { ref: "LD-000233", shipper: "SH-4109", laneId: "L5", cargo: "Sesame seeds (export)", cargoType: "Agricultural", weightQ: 80, status: "cancelled", postedAt: "2026-09-29T07:10:00Z", quotes: [["BR-1087", 760, "expired"]] },
  { ref: "LD-000234", shipper: "SH-3902", laneId: "L1", cargo: "DAP fertilizer", cargoType: "Bulk", weightQ: 300, status: "rejected", postedAt: "2026-09-30T09:00:00Z", quotes: [], postedVia: "agent" },
  { ref: "LD-000236", shipper: "SH-8802", laneId: "L1", cargo: "Portland cement", cargoType: "Construction", weightQ: 150, status: "settled", postedAt: "2026-09-30T06:20:00Z", tripRef: "TR-000120", quotes: [["BR-1102", 610, "accepted"], ["BR-1087", 640, "rejected"]], shipperPayStatus: "paid" },
  { ref: "LD-000237", shipper: "SH-2276", laneId: "L1", cargo: "PET preforms", cargoType: "Packaged goods", weightQ: 120, status: "invoiced", postedAt: "2026-09-30T10:45:00Z", tripRef: "TR-000120", quotes: [["BR-1102", 620, "accepted"]], shipperPayStatus: "partial" },
  { ref: "LD-000238", shipper: "SH-6630", laneId: "L1", cargo: "Rebar coils", cargoType: "Steel", weightQ: 110, status: "pod_received", postedAt: "2026-10-01T08:00:00Z", tripRef: "TR-000120", quotes: [["BR-1087", 615, "accepted"], ["BR-1121", 650, "rejected"], ["BR-1102", 635, "rejected"]] },
  { ref: "LD-000239", shipper: "SH-4109", laneId: "L5", cargo: "Sesame seeds (export)", cargoType: "Agricultural", weightQ: 140, status: "delivered", postedAt: "2026-10-02T07:30:00Z", tripRef: "TR-000124", quotes: [["BR-1087", 750, "accepted"], ["BR-1140", 770, "rejected"]] },
  { ref: "LD-000240", shipper: "SH-5521", laneId: "L5", cargo: "Green coffee (export)", cargoType: "Agricultural", weightQ: 90, status: "delivered", postedAt: "2026-10-02T09:10:00Z", tripRef: "TR-000124", quotes: [["BR-1140", 780, "accepted"]] },
  { ref: "LD-000241", shipper: "SH-1044", laneId: "L1", cargo: "Gypsum", cargoType: "Bulk", weightQ: 200, status: "in_transit", postedAt: "2026-10-04T06:00:00Z", tripRef: "TR-000126", quotes: [["BR-1087", 600, "accepted"], ["BR-1102", 625, "rejected"]] },
  { ref: "LD-000242", shipper: "SH-3902", laneId: "L1", cargo: "Urea fertilizer", cargoType: "Bulk", weightQ: 180, status: "in_transit", postedAt: "2026-10-04T08:30:00Z", tripRef: "TR-000126", quotes: [["BR-1102", 605, "accepted"], ["BR-1149", 615, "rejected"]] },
  { ref: "LD-000243", shipper: "SH-5521", laneId: "L4", cargo: "Jute sacks & packaging", cargoType: "Packaged goods", weightQ: 40, status: "in_transit", postedAt: "2026-10-06T07:15:00Z", tripRef: "TR-000127", quotes: [["BR-1140", 260, "accepted"]], exception: "Held 45 min at Awash Arba weighbridge" },
  { ref: "LD-000244", shipper: "SH-4478", laneId: "L4", cargo: "Packaged wheat flour", cargoType: "Food", weightQ: 120, status: "in_transit", postedAt: "2026-10-06T10:00:00Z", tripRef: "TR-000127", quotes: [["BR-1140", 255, "accepted"], ["BR-1149", 270, "rejected"]] },
  { ref: "LD-000245", shipper: "SH-3310", laneId: "L2", cargo: "Heavy machinery spares", cargoType: "Machinery", weightQ: 85, status: "dispatched", postedAt: "2026-10-06T12:40:00Z", tripRef: "TR-000129", quotes: [["BR-1102", 580, "accepted"], ["BR-1121", 590, "rejected"]] },
  { ref: "LD-000246", shipper: "SH-6630", laneId: "L2", cargo: "Steel billets", cargoType: "Steel", weightQ: 300, status: "dispatched", postedAt: "2026-10-07T06:05:00Z", tripRef: "TR-000129", quotes: [["BR-1121", 560, "accepted"], ["BR-1087", 575, "rejected"]] },
  { ref: "LD-000247", shipper: "SH-8802", laneId: "L1", cargo: "Portland cement", cargoType: "Construction", weightQ: 100, status: "allocated", postedAt: "2026-10-07T07:20:00Z", tripRef: "TR-000128", quotes: [["BR-1102", 615, "accepted"]] },
  { ref: "LD-000248", shipper: "SH-2276", laneId: "L1", cargo: "PET preforms", cargoType: "Packaged goods", weightQ: 120, status: "allocated", postedAt: "2026-10-07T11:00:00Z", tripRef: "TR-000128", quotes: [["BR-1102", 620, "accepted"], ["BR-1149", 640, "rejected"]] },
  { ref: "LD-000249", shipper: "SH-9012", laneId: "L3", cargo: "Textile machinery parts", cargoType: "Machinery", weightQ: 150, status: "allocated", postedAt: "2026-10-07T13:30:00Z", tripRef: "TR-000131", quotes: [["BR-1121", 370, "accepted"]], postedVia: "agent" },
  { ref: "LD-000250", shipper: "SH-4478", laneId: "L3", cargo: "Packaged edible oil", cargoType: "Food", weightQ: 150, status: "allocated", postedAt: "2026-10-08T06:45:00Z", tripRef: "TR-000131", quotes: [["BR-1121", 365, "accepted"], ["BR-1087", 380, "rejected"]], exception: "Carrier operating permit awaiting re-verification" },
  { ref: "LD-000251", shipper: "SH-4109", laneId: "L5", cargo: "Sesame seeds (export)", cargoType: "Agricultural", weightQ: 160, status: "allocated", postedAt: "2026-10-08T08:00:00Z", tripRef: "TR-000134", quotes: [["BR-1087", 755, "accepted"], ["BR-1140", 765, "rejected"]] },
  { ref: "LD-000252", shipper: "SH-5521", laneId: "L4", cargo: "Coffee hulling spares", cargoType: "Machinery", weightQ: 60, status: "allocated", postedAt: "2026-10-08T09:20:00Z", tripRef: "TR-000137", quotes: [["BR-1140", 265, "accepted"]] },
  { ref: "LD-000253", shipper: "SH-4478", laneId: "L4", cargo: "Animal feed", cargoType: "Agricultural", weightQ: 80, status: "allocated", postedAt: "2026-10-08T14:10:00Z", tripRef: "TR-000137", quotes: [["BR-1149", 250, "accepted"], ["BR-1140", 258, "rejected"]] },
  { ref: "LD-000254", shipper: "SH-1044", laneId: "L1", cargo: "Gypsum", cargoType: "Bulk", weightQ: 200, status: "booked", postedAt: "2026-10-05T07:00:00Z", quotes: [["BR-1087", 600, "accepted"], ["BR-1102", 620, "rejected"]], exception: "Trip TR-000121 cancelled — needs a new trip" },
  { ref: "LD-000255", shipper: "SH-9012", laneId: "L3", cargo: "Cotton yarn", cargoType: "Textiles", weightQ: 150, status: "booked", postedAt: "2026-10-09T08:40:00Z", quotes: [["BR-1121", 360, "accepted"], ["BR-1087", 372, "rejected"]] },
  { ref: "LD-000256", shipper: "SH-3310", laneId: "L2", cargo: "Industrial machinery", cargoType: "Machinery", weightQ: 85, status: "quoted", postedAt: "2026-10-09T10:15:00Z", quotes: [["BR-1102", 585, "offered"], ["BR-1121", 579, "offered"], ["BR-1087", 595, "countered"]] },
  { ref: "LD-000257", shipper: "SH-6630", laneId: "L1", cargo: "Rebar coils", cargoType: "Steel", weightQ: 180, status: "quoted", postedAt: "2026-10-09T12:30:00Z", quotes: [["BR-1087", 612, "offered"], ["BR-1102", 618, "offered"], ["BR-1149", 605, "offered"], ["BR-1121", 630, "offered"]] },
  { ref: "LD-000258", shipper: "SH-6120", laneId: "L6", cargo: "Construction steel", cargoType: "Steel", weightQ: 250, status: "quoted", postedAt: "2026-10-10T06:00:00Z", quotes: [["BR-1149", 540, "offered"], ["BR-1102", 552, "offered"]] },
  { ref: "LD-000259", shipper: "SH-7015", laneId: "L7", cargo: "Wheat flour", cargoType: "Food", weightQ: 200, status: "posted", postedAt: "2026-10-10T07:45:00Z", quotes: [], postedVia: "agent" },
  { ref: "LD-000260", shipper: "SH-2276", laneId: "L1", cargo: "Raw sugar", cargoType: "Food", weightQ: 100, status: "posted", postedAt: "2026-10-10T09:05:00Z", quotes: [] },
];

// Order in which a load moves through its lifecycle.
const lifecycle: LoadStatus[] = [
  "posted",
  "quoted",
  "booked",
  "allocated",
  "dispatched",
  "in_transit",
  "delivered",
  "pod_received",
  "invoiced",
  "settled",
];

const HOUR = 3_600_000;

function addHours(iso: string, hours: number) {
  return new Date(new Date(iso).getTime() + hours * HOUR).toISOString();
}

function buildHistory(seed: LoadSeed, trip: TripSeed | undefined, brokerName: string | null) {
  const events: StatusEvent[] = [
    { status: "posted", at: seed.postedAt, by: seed.postedVia === "agent" ? "Agent · Hanna Tesfaye" : "Shipper (app)" },
  ];
  if (seed.status === "rejected") {
    events.push({ status: "rejected", at: addHours(seed.postedAt, 2), by: "Admin · Samuel Girma", note: "Duplicate of LD-000231" });
    return events;
  }
  const reached = lifecycle.indexOf(seed.status);
  const departure = trip?.dispatchedAt ?? addHours(seed.postedAt, 40);
  const steps: [LoadStatus, string, string, string?][] = [
    ["quoted", addHours(seed.postedAt, 2), "Broker", `${seed.quotes.length} quote(s) received`],
    ["booked", addHours(seed.postedAt, 18), "Shipper (app)", brokerName ? `Accepted ${brokerName}` : undefined],
    ["allocated", addHours(seed.postedAt, 26), `Broker · ${brokerName}`, trip ? `On ${trip.ref} (${trip.truckPlate})` : undefined],
    ["dispatched", departure, "Carrier (app)"],
    ["in_transit", addHours(departure, 3), "Carrier (app)", `Left ${laneById(seed.laneId).originCity}`],
    ["delivered", addHours(departure, 30), "Carrier (app)"],
    ["pod_received", addHours(departure, 34), "Agent · Dawit Bekele", "Signed POD uploaded"],
    ["invoiced", addHours(departure, 50), "Admin · Samuel Girma"],
    ["settled", addHours(departure, 110), "Admin · Samuel Girma", "CBE transfer confirmed"],
  ];
  for (const [status, at, by, note] of steps) {
    if (lifecycle.indexOf(status) > reached) break;
    if (status === "quoted" && seed.quotes.length === 0) continue;
    events.push({ status, at, by, note });
  }
  if (seed.status === "cancelled") {
    events.push({ status: "cancelled", at: addHours(seed.postedAt, 30), by: "Shipper (app)", note: "Cargo no longer ready" });
  }
  return events;
}

export const loads: Load[] = loadSeeds.map((seed) => {
  const lane = laneById(seed.laneId);
  const trip = tripSeeds.find((t) => t.ref === seed.tripRef);
  const quotes: Quote[] = seed.quotes.map(([code, perQ, status], i) => ({
    id: `${seed.ref}-Q${i + 1}`,
    broker: brokerRef(code),
    amount: perQ * seed.weightQ,
    status,
    at: addHours(seed.postedAt, 1 + i * 1.5),
  }));
  const accepted = quotes.find((q) => q.status === "accepted");
  return {
    id: seed.ref,
    ref: seed.ref,
    shipper: shipperRef(seed.shipper),
    broker: accepted?.broker ?? null,
    lane,
    cargo: seed.cargo,
    cargoType: seed.cargoType,
    weightQ: seed.weightQ,
    sellRate: accepted?.amount ?? null,
    shipperPayStatus: seed.shipperPayStatus ?? "unpaid",
    status: seed.status,
    postedVia: seed.postedVia ?? "app",
    postedAt: seed.postedAt,
    tripRef: seed.tripRef ?? null,
    quotes,
    history: buildHistory(seed, trip, accepted?.broker.name ?? null).reverse(),
    exception: seed.exception,
  };
});

// ---------------------------------------------------------------- allocations

/** Platform fee charged to the broker on top of the cost share (Settings → Fees). */
export const PLATFORM_FEE_PERCENT = 3.5;

export type Allocation = {
  id: string;
  tripRef: string;
  load: Load;
  broker: PartyRef;
  allocatedQ: number;
  /** ratePerQuintal × allocatedQ, fixed at allocation */
  costShare: number;
  platformFee: number;
};

export type Trip = Omit<TripSeed, "carrier" | "laneId"> & {
  id: string;
  carrier: PartyRef;
  lane: Lane;
  allocations: Allocation[];
  allocatedQ: number;
  /** Σ cost share — what the platform owes the carrier */
  payoutAmount: number;
};

export const trips: Trip[] = tripSeeds.map(({ carrier, laneId, ...seed }) => {
  const allocations: Allocation[] = loads
    .filter((l) => l.tripRef === seed.ref && l.broker)
    .map((load) => {
      const costShare = seed.ratePerQuintal * load.weightQ;
      return {
        id: `${seed.ref}-${load.ref}`,
        tripRef: seed.ref,
        load,
        broker: load.broker!,
        allocatedQ: load.weightQ,
        costShare,
        platformFee: Math.round(costShare * PLATFORM_FEE_PERCENT) / 100,
      };
    });
  return {
    ...seed,
    id: seed.ref,
    carrier: carrierRef(carrier),
    lane: laneById(laneId),
    allocations,
    allocatedQ: allocations.reduce((sum, a) => sum + a.allocatedQ, 0),
    payoutAmount: allocations.reduce((sum, a) => sum + a.costShare, 0),
  };
});

export const allocations: Allocation[] = trips.flatMap((t) => t.allocations);
