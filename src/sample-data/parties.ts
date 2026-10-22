// SAMPLE DATA: brokers, carriers and shippers. Shapes follow the Prisma models
// plus a display code. Replace with API data once the endpoints exist.

export type PartyRef = { code: string; name: string };

export type BrokerStatus = "pending" | "active" | "suspended";

export type Broker = PartyRef & {
  phone: string;
  base: "office" | "home" | null;
  status: BrokerStatus;
  otpVerified: boolean;
  approvedBy: string | null;
  joinedAt: string;
  /** Uploaded verification documents */
  documents: string[];
};

export const brokers: Broker[] = [
  {
    code: "BR-1078",
    name: "Selam Cargo Agents",
    phone: "+251 911 402 118",
    base: "office",
    status: "suspended",
    otpVerified: true,
    approvedBy: "Samuel Girma",
    joinedAt: "2026-03-14T09:20:00Z",
    documents: ["Trade license", "TIN certificate"],
  },
  {
    code: "BR-1087",
    name: "Awash Union Logistics",
    phone: "+251 911 556 230",
    base: "office",
    status: "active",
    otpVerified: true,
    approvedBy: "Samuel Girma",
    joinedAt: "2026-04-02T07:45:00Z",
    documents: ["Trade license", "TIN certificate", "Kebele ID"],
  },
  {
    code: "BR-1102",
    name: "Addis Freight Brokerage",
    phone: "+251 912 300 845",
    base: "office",
    status: "active",
    otpVerified: true,
    approvedBy: "Hanna Tesfaye",
    joinedAt: "2026-05-11T11:05:00Z",
    documents: ["Trade license", "TIN certificate", "Kebele ID"],
  },
  {
    code: "BR-1121",
    name: "Horn Logistics Ltd",
    phone: "+251 915 778 412",
    base: "office",
    status: "active",
    otpVerified: true,
    approvedBy: "Samuel Girma",
    joinedAt: "2026-06-20T06:30:00Z",
    documents: ["Trade license", "TIN certificate", "Kebele ID"],
  },
  {
    code: "BR-1140",
    name: "Sidama Cargo Partners",
    phone: "+251 916 120 993",
    base: "home",
    status: "active",
    otpVerified: true,
    approvedBy: "Dawit Bekele",
    joinedAt: "2026-07-28T13:15:00Z",
    documents: ["Trade license", "Kebele ID"],
  },
  {
    code: "BR-1149",
    name: "Merkato Freight Agents",
    phone: "+251 913 664 507",
    base: "home",
    status: "active",
    otpVerified: true,
    approvedBy: "Hanna Tesfaye",
    joinedAt: "2026-09-02T08:00:00Z",
    documents: ["Trade license", "TIN certificate", "Kebele ID"],
  },
  {
    code: "BR-1152",
    name: "Tana Link Brokers",
    phone: "+251 918 205 771",
    base: "home",
    status: "pending",
    otpVerified: true,
    approvedBy: null,
    joinedAt: "2026-10-09T15:42:00Z",
    documents: ["Trade license", "Kebele ID"],
  },
];

export type CarrierStatus = "active" | "inactive" | "blacklisted";

export type Carrier = PartyRef & {
  phone: string;
  equipmentTypes: string[];
  /** 1–5 */
  rating: number | null;
  whatsappFallback: boolean;
  status: CarrierStatus;
  trucks: string[];
  joinedAt: string;
  /** Document waiting for ops verification */
  pendingDocument?: string;
  note?: string;
};

export const carriers: Carrier[] = [
  {
    code: "CR-2011",
    name: "Abdi Transport",
    phone: "+251 911 870 224",
    equipmentTypes: ["Sinotruk trailer", "Flatbed"],
    rating: 5,
    whatsappFallback: true,
    status: "active",
    trucks: ["ET-12345", "ET-12380"],
    joinedAt: "2026-02-18T08:00:00Z",
  },
  {
    code: "CR-2014",
    name: "Red Sea Haulers",
    phone: "+251 925 331 640",
    equipmentTypes: ["Isuzu FSR", "Box truck"],
    rating: 4,
    whatsappFallback: true,
    status: "active",
    trucks: ["ET-90214"],
    joinedAt: "2026-03-05T10:30:00Z",
  },
  {
    code: "CR-2020",
    name: "Rift Valley Trucking",
    phone: "+251 916 402 559",
    equipmentTypes: ["Isuzu FSR"],
    rating: 4,
    whatsappFallback: false,
    status: "active",
    trucks: ["ET-55128"],
    joinedAt: "2026-04-22T07:10:00Z",
  },
  {
    code: "CR-2026",
    name: "TransHorn Freight PLC",
    phone: "+251 915 600 781",
    equipmentTypes: ["Mercedes Actros", "Container chassis"],
    rating: 4,
    whatsappFallback: true,
    status: "active",
    trucks: ["ET-77310", "ET-77342", "ET-77365"],
    joinedAt: "2026-05-01T09:00:00Z",
    pendingDocument: "Cross-border operating permit (Ethiopia–Djibouti)",
  },
  {
    code: "CR-2031",
    name: "Selam Bus & Freight",
    phone: "+251 911 095 336",
    equipmentTypes: ["Sinotruk trailer"],
    rating: 3,
    whatsappFallback: true,
    status: "active",
    trucks: ["ET-30877"],
    joinedAt: "2026-06-09T12:20:00Z",
    pendingDocument: "Vehicle libre — ET-30877 renewal",
  },
  {
    code: "CR-2035",
    name: "Tana Haul Co.",
    phone: "+251 918 744 120",
    equipmentTypes: ["Sinotruk trailer", "Tipper"],
    rating: 5,
    whatsappFallback: false,
    status: "active",
    trucks: ["ET-41902", "ET-41955"],
    joinedAt: "2026-06-30T06:45:00Z",
  },
  {
    code: "CR-2040",
    name: "Gojjam Express Trucking",
    phone: "+251 918 330 652",
    equipmentTypes: ["Isuzu NPR"],
    rating: 2,
    whatsappFallback: true,
    status: "inactive",
    trucks: ["ET-60455"],
    joinedAt: "2026-07-14T14:00:00Z",
    note: "No trips posted in 60 days",
  },
  {
    code: "CR-2042",
    name: "Blue Nile Logistics",
    phone: "+251 913 228 907",
    equipmentTypes: ["Flatbed"],
    rating: 1,
    whatsappFallback: true,
    status: "blacklisted",
    trucks: ["ET-82014"],
    joinedAt: "2026-01-20T09:30:00Z",
    note: "Cargo diverted on TR-000064 (Aug 2026)",
  },
];

export type Shipper = PartyRef & {
  phone: string;
  city: string;
  creditTerms: string | null;
  otpVerified: boolean;
  joinedAt: string;
};

export const shippers: Shipper[] = [
  { code: "SH-1044", name: "Dangote Cement Ethiopia", phone: "+251 911 204 330", city: "Mugher", creditTerms: "Net 30", otpVerified: true, joinedAt: "2026-02-10T08:00:00Z" },
  { code: "SH-2276", name: "Moha Soft Drinks", phone: "+251 911 518 772", city: "Addis Ababa", creditTerms: "Net 15", otpVerified: true, joinedAt: "2026-02-26T09:15:00Z" },
  { code: "SH-3310", name: "Midroc Gold Mining", phone: "+251 912 630 104", city: "Shakiso", creditTerms: "Net 30", otpVerified: true, joinedAt: "2026-03-18T10:40:00Z" },
  { code: "SH-3902", name: "Adama Fertilizer Depot", phone: "+251 922 110 845", city: "Adama", creditTerms: "Net 15", otpVerified: true, joinedAt: "2026-04-03T07:25:00Z" },
  { code: "SH-4109", name: "Abebe Agri Export PLC", phone: "+251 916 455 201", city: "Hawassa", creditTerms: null, otpVerified: true, joinedAt: "2026-04-15T11:50:00Z" },
  { code: "SH-4478", name: "Bishoftu Agro Processing", phone: "+251 911 873 566", city: "Bishoftu", creditTerms: null, otpVerified: true, joinedAt: "2026-05-07T13:05:00Z" },
  { code: "SH-5521", name: "Hawassa Coffee Union", phone: "+251 916 002 418", city: "Hawassa", creditTerms: null, otpVerified: true, joinedAt: "2026-05-29T06:55:00Z" },
  { code: "SH-6120", name: "Mesfin Industrial Engineering", phone: "+251 914 702 390", city: "Mekelle", creditTerms: "Net 30", otpVerified: true, joinedAt: "2026-06-12T08:35:00Z" },
  { code: "SH-6630", name: "Kality Steel Works", phone: "+251 911 366 925", city: "Addis Ababa", creditTerms: "Net 7", otpVerified: true, joinedAt: "2026-07-01T09:10:00Z" },
  { code: "SH-7015", name: "Tana Flour Mills", phone: "+251 918 557 043", city: "Bahir Dar", creditTerms: null, otpVerified: false, joinedAt: "2026-10-08T16:20:00Z" },
  { code: "SH-8802", name: "EthioCement PLC", phone: "+251 911 905 617", city: "Addis Ababa", creditTerms: "Net 15", otpVerified: true, joinedAt: "2026-01-30T10:00:00Z" },
  { code: "SH-9012", name: "Dire Dawa Textile SC", phone: "+251 925 118 360", city: "Dire Dawa", creditTerms: "Net 30", otpVerified: true, joinedAt: "2026-03-02T12:45:00Z" },
];

function byCode<T extends PartyRef>(list: T[]) {
  return (code: string): PartyRef => {
    const party = list.find((p) => p.code === code);
    if (!party) throw new Error(`Unknown sample party ${code}`);
    return { code: party.code, name: party.name };
  };
}

export const brokerRef = byCode(brokers);
export const carrierRef = byCode(carriers);
export const shipperRef = byCode(shippers);
