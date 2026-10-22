// SAMPLE DATA for the settings screens. Replace with API data once the
// backend has a settings endpoint.

export const sampleGeneral = {
  platformName: "Ethio Load",
  supportPhone: "+251 911 000 000",
  supportEmail: "support@ethioload.et",
  officeAddress: "Bole Sub-city, Addis Ababa",
  timezone: "Africa/Addis_Ababa",
  calendar: "gregorian",
  language: "en",
};

export const sampleMarketplace = {
  quoteWindowHours: 24,
  maxQuotesPerLoad: 10,
  quoteValidityHours: 48,
  minLoadWeightQ: 5,
  requireLoadPhotos: true,
  allowCounterOffers: true,
  autoCancelUnquotedDays: 7,
};

export const sampleTrips = {
  defaultCapacityQ: 400,
  maxCapacityQ: 600,
  minFillPercentToDispatch: 60,
  dispatchBy: "carrier_or_admin",
  allowPullAfterDeparture: true,
  pullGraceHours: 12,
};

export const sampleFees = {
  feeType: "percent",
  feePercent: 3.5,
  feePerQuintal: 15,
  minFeeEtb: 200,
  vatPercent: 15,
  payoutCycle: "per_trip",
  bankName: "Commercial Bank of Ethiopia",
  bankAccount: "1000 1234 5678 9",
  methods: { cash: true, telebirr: true, bank: true },
};

export const sampleVerification = {
  autoApproveBrokers: false,
  brokerDocs: { trade_license: true, tin_certificate: true, kebele_id: true },
  carrierDocs: {
    trade_license: true,
    vehicle_libre: true,
    insurance: true,
    driver_license: true,
    cross_border_permit: false,
  },
  documentExpiryWarningDays: 30,
  otpLength: 6,
  otpExpiryMinutes: 5,
  otpResendSeconds: 60,
  otpMaxAttempts: 5,
};

export const sampleNotifications = {
  smsProvider: "afromessage",
  senderId: "ETHIOLOAD",
  events: {
    load_posted: { sms: true, label: "New load posted on a broker's lane" },
    quote_received: { sms: true, label: "Shipper receives a new quote" },
    quote_accepted: { sms: true, label: "Broker's quote accepted or rejected" },
    load_allocated: { sms: true, label: "Load allocated to a carrier trip" },
    trip_dispatched: { sms: true, label: "Trip dispatched" },
    load_delivered: { sms: true, label: "Load delivered / POD received" },
    payout_recorded: { sms: false, label: "Carrier payout recorded" },
  } as Record<string, { sms: boolean; label: string }>,
  adminDigestEmail: "ops@ethioload.et",
  dailyDigest: true,
};

export type StaffMember = {
  id: string;
  name: string;
  phone: string;
  role: "admin" | "agent";
  status: "active" | "suspended";
  lastActive: string;
};

export const sampleStaff: StaffMember[] = [
  { id: "1", name: "Samuel Girma", phone: "+251 911 234 567", role: "admin", status: "active", lastActive: "Now" },
  { id: "2", name: "Hanna Tesfaye", phone: "+251 912 778 210", role: "agent", status: "active", lastActive: "12 min ago" },
  { id: "3", name: "Dawit Bekele", phone: "+251 913 455 902", role: "agent", status: "active", lastActive: "Yesterday" },
  { id: "4", name: "Mekdes Alemu", phone: "+251 914 300 118", role: "agent", status: "suspended", lastActive: "21 days ago" },
];

export const sampleSecurity = {
  sessionHours: 12,
  idleLogoutMinutes: 30,
  passwordMinLength: 10,
  requireStrongPassword: true,
  maxLoginAttempts: 5,
  auditRetentionDays: 365,
};
