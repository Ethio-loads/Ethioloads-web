// SAMPLE DATA for the admin dashboard. Replace with API data once the
// backend has dashboard endpoints.

import type { StatTrend } from "@/components/data-display/stat-card";

export type DashboardStat = {
  key: "loads" | "trips" | "payload" | "utilization" | "verifications" | "settlement";
  label: string;
  value: string;
  unit?: string;
  trend?: StatTrend;
  hint: string;
};

export const sampleStats: DashboardStat[] = [
  {
    key: "loads",
    label: "Active loads",
    value: "148",
    trend: { value: "+12%", direction: "up" },
    hint: "32 quoted · 46 booked · 42 in transit",
  },
  {
    key: "trips",
    label: "Trips",
    value: "38",
    hint: "12 open · 16 filling · 8 full · 2 staged",
  },
  {
    key: "payload",
    label: "Freight payload",
    value: "18,450",
    unit: "q",
    hint: "≈ 1,845 metric tons",
  },
  {
    key: "utilization",
    label: "Trip utilization",
    value: "84.6",
    unit: "%",
    trend: { value: "+3.1%", direction: "up" },
    hint: "3,200 q residual space",
  },
  {
    key: "verifications",
    label: "Verifications due",
    value: "4",
    unit: "pending",
    hint: "2 carriers · 1 truck · 1 broker",
  },
  {
    key: "settlement",
    label: "Awaiting settlement",
    value: "4.82",
    unit: "M ETB",
    hint: "Manual CBE confirmation",
  },
];

export type LaneCapacity = {
  id: string;
  origin: string;
  destination: string;
  tag: string;
  description: string;
  /** Sum of allocated quintals across open/filling trips on the lane */
  allocatedQ: number;
  /** Sum of trip capacity (quintals) */
  capacityQ: number;
};

// Remaining capacity = total trip capacity (q) − consolidated load weight (q)
export const sampleLaneCapacity: LaneCapacity[] = [
  {
    id: "djibouti-addis",
    origin: "Djibouti FTZ",
    destination: "Addis Ababa",
    tag: "A1 Express",
    description: "Major import artery · bulk grain, fertilizer & steel",
    allocatedQ: 11000,
    capacityQ: 12500,
  },
  {
    id: "berbera-diredawa",
    origin: "Berbera Corridor",
    destination: "Dire Dawa",
    tag: "Eastern Spur",
    description: "Containerized textiles & packaged consumer goods",
    allocatedQ: 3200,
    capacityQ: 4200,
  },
  {
    id: "addis-hawassa",
    origin: "Addis Ababa",
    destination: "Hawassa",
    tag: "Southern Agro",
    description: "Industrial park feeder · coffee & finished apparel export",
    allocatedQ: 1600,
    capacityQ: 1750,
  },
];

export type ConsignmentStatus = "quoted" | "booked" | "allocated" | "in_transit";

export type Consignment = {
  id: string;
  ref: string;
  shipper: { name: string; code: string };
  /** Winning broker; null while quotes are still open */
  broker: { name: string; code: string } | null;
  origin: string;
  destination: string;
  routeNote: string;
  cargo: string;
  weightQ: number;
  trip: { ref: string; carrier: string; plate: string } | null;
  /** Shown under the trip column when no trip is assigned yet */
  tripNote?: string;
  status: ConsignmentStatus;
  /** Flagged rows show up under the Exceptions tab */
  exception?: string;
};

export const sampleConsignments: Consignment[] = [
  {
    id: "245",
    ref: "LD-000245",
    shipper: { name: "EthioCement PLC", code: "SH-8802" },
    broker: { name: "Addis Freight Brokerage", code: "BR-1102" },
    origin: "Djibouti Port",
    destination: "Addis Ababa",
    routeNote: "A1 Expressway (860 km)",
    cargo: "Portland Cement",
    weightQ: 100,
    trip: { ref: "TR-000128", carrier: "Abdi Transport", plate: "ET-12345" },
    status: "in_transit",
  },
  {
    id: "246",
    ref: "LD-000246",
    shipper: { name: "Abebe Agri Export PLC", code: "SH-4109" },
    broker: { name: "Awash Union Logistics", code: "BR-1087" },
    origin: "Hawassa Ind. Park",
    destination: "Djibouti Port",
    routeNote: "Via Modjo Dry Port",
    cargo: "Sesame Seeds (Export)",
    weightQ: 60,
    trip: { ref: "TR-000134", carrier: "Red Sea Haulers", plate: "ET-90214" },
    status: "allocated",
  },
  {
    id: "247",
    ref: "LD-000247",
    shipper: { name: "Dire Dawa Textile SC", code: "SH-9012" },
    broker: { name: "Horn Logistics Ltd", code: "BR-1121" },
    origin: "Berbera Port",
    destination: "Dire Dawa",
    routeNote: "Customs clearing Dire Dawa",
    cargo: "Agri Equipment Parts",
    weightQ: 150,
    trip: null,
    tripNote: "Awaiting carrier trip",
    status: "booked",
  },
  {
    id: "248",
    ref: "LD-000248",
    shipper: { name: "Midroc Gold Mining", code: "SH-3310" },
    broker: null,
    origin: "Djibouti Port",
    destination: "Mojo Inland Depot",
    routeNote: "Heavy machinery spares",
    cargo: "Industrial Machinery",
    weightQ: 85,
    trip: null,
    tripNote: "3 broker quotes received",
    status: "quoted",
  },
  {
    id: "249",
    ref: "LD-000249",
    shipper: { name: "Moha Soft Drinks", code: "SH-2276" },
    broker: { name: "Addis Freight Brokerage", code: "BR-1102" },
    origin: "Djibouti Port",
    destination: "Addis Ababa",
    routeNote: "A1 Expressway (860 km)",
    cargo: "PET Preforms",
    weightQ: 120,
    trip: { ref: "TR-000128", carrier: "Abdi Transport", plate: "ET-12345" },
    status: "allocated",
  },
  {
    id: "250",
    ref: "LD-000250",
    shipper: { name: "Hawassa Coffee Union", code: "SH-5521" },
    broker: { name: "Sidama Cargo Partners", code: "BR-1140" },
    origin: "Addis Ababa",
    destination: "Hawassa",
    routeNote: "Via Ziway–Shashemene",
    cargo: "Jute Sacks & Packaging",
    weightQ: 40,
    trip: { ref: "TR-000137", carrier: "Rift Valley Trucking", plate: "ET-55128" },
    status: "in_transit",
    exception: "Held 45 min at Awash Arba weighbridge",
  },
  {
    id: "251",
    ref: "LD-000251",
    shipper: { name: "Dangote Cement Ethiopia", code: "SH-1044" },
    broker: { name: "Awash Union Logistics", code: "BR-1087" },
    origin: "Djibouti Port",
    destination: "Addis Ababa",
    routeNote: "Via Galafi border post",
    cargo: "Gypsum",
    weightQ: 200,
    trip: null,
    tripNote: "No trip with 200 q free on lane",
    status: "booked",
    exception: "Trip departure passed — load pulled off TR-000121",
  },
  {
    id: "252",
    ref: "LD-000252",
    shipper: { name: "Kality Steel Works", code: "SH-6630" },
    broker: null,
    origin: "Djibouti Port",
    destination: "Addis Ababa",
    routeNote: "A1 Expressway (860 km)",
    cargo: "Rebar Coils",
    weightQ: 180,
    trip: null,
    tripNote: "5 broker quotes received",
    status: "quoted",
  },
  {
    id: "253",
    ref: "LD-000253",
    shipper: { name: "Bishoftu Agro Processing", code: "SH-4478" },
    broker: { name: "Horn Logistics Ltd", code: "BR-1121" },
    origin: "Berbera Port",
    destination: "Dire Dawa",
    routeNote: "Via Togochale",
    cargo: "Packaged Edible Oil",
    weightQ: 95,
    trip: { ref: "TR-000140", carrier: "TransHorn Freight PLC", plate: "ET-77310" },
    status: "allocated",
    exception: "Carrier operating permit awaiting re-verification",
  },
  {
    id: "254",
    ref: "LD-000254",
    shipper: { name: "Adama Fertilizer Depot", code: "SH-3902" },
    broker: { name: "Addis Freight Brokerage", code: "BR-1102" },
    origin: "Djibouti FTZ",
    destination: "Addis Ababa",
    routeNote: "Via Mojo Dry Port",
    cargo: "Urea Fertilizer",
    weightQ: 250,
    trip: { ref: "TR-000131", carrier: "Selam Bus & Freight", plate: "ET-30877" },
    status: "in_transit",
  },
];

export type AlertKind = "dispatch" | "verification" | "settlement";

export type OperationalAlert = {
  id: string;
  kind: AlertKind;
  tag: string;
  title: string;
  body: string;
  meta: string;
  action: { label: string; href: string };
};

export const sampleAlerts: OperationalAlert[] = [
  {
    id: "a1",
    kind: "dispatch",
    tag: "High priority",
    title: "Trip TR-000128 departs in 4 hrs",
    body: "Truck ET-12345 has 150 q capacity remaining at Djibouti FTZ staging area before departure cutoff.",
    meta: "Djibouti ⇄ Addis Ababa",
    action: { label: "Match booked loads", href: "/trips" },
  },
  {
    id: "a2",
    kind: "verification",
    tag: "Carrier",
    title: "Carrier document verification",
    body: "TransHorn Freight PLC uploaded an updated cross-border operating permit (Ethiopia–Djibouti corridor).",
    meta: "Awaiting ops approval",
    action: { label: "Review & verify", href: "/carriers" },
  },
  {
    id: "a3",
    kind: "settlement",
    tag: "Settlement",
    title: "CBE deposit confirmation",
    body: "Commercial Bank of Ethiopia deposit ref #CBE-99120 is ready for manual confirmation (ETB 240,000).",
    meta: "Shipper: EthioCement PLC",
    action: { label: "Record payment", href: "/settlement" },
  },
];

export type Checkpoint = {
  id: string;
  name: string;
  state: "clear" | "slow";
  detail: string;
};

export const sampleCheckpoints: Checkpoint[] = [
  { id: "galafi", name: "Galafi Border Post", state: "clear", detail: "Avg delay 18 min" },
  { id: "mojo", name: "Mojo Dry Port Staging", state: "clear", detail: "12 bays open" },
  { id: "awash", name: "Awash Arba Weighbridge", state: "slow", detail: "Slow queues (45 min)" },
];
