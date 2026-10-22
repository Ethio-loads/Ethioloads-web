// SAMPLE DATA: audit trail. The audit_log table is not in the schema yet.

export type AuditActorRole = "admin" | "agent" | "broker" | "carrier" | "shipper" | "system";

export type AuditCategory = "auth" | "partner" | "load" | "trip" | "settlement" | "settings";

export type AuditEntry = {
  id: string;
  at: string;
  actor: { name: string; role: AuditActorRole };
  category: AuditCategory;
  /** Machine-readable action, e.g. "broker.approved" */
  action: string;
  target: string;
  summary: string;
  ip: string | null;
};

export const auditLog: AuditEntry[] = [
  { id: "a40", at: "2026-10-10T09:05:00Z", actor: { name: "Moha Soft Drinks", role: "shipper" }, category: "load", action: "load.posted", target: "LD-000260", summary: "Posted 100 q raw sugar on Djibouti Port → Addis Ababa", ip: null },
  { id: "a39", at: "2026-10-10T08:12:00Z", actor: { name: "Samuel Girma", role: "admin" }, category: "auth", action: "auth.login", target: "Staff #1", summary: "Signed in to the admin console", ip: "196.188.42.17" },
  { id: "a38", at: "2026-10-10T07:45:00Z", actor: { name: "Hanna Tesfaye", role: "agent" }, category: "load", action: "load.posted", target: "LD-000259", summary: "Posted on behalf of Tana Flour Mills (phone order)", ip: "196.188.42.30" },
  { id: "a37", at: "2026-10-10T06:20:00Z", actor: { name: "Merkato Freight Agents", role: "broker" }, category: "load", action: "quote.offered", target: "LD-000258", summary: "Quoted ETB 135,000 for 250 q construction steel", ip: "197.156.86.4" },
  { id: "a36", at: "2026-10-10T03:50:00Z", actor: { name: "Selam Bus & Freight", role: "carrier" }, category: "trip", action: "trip.dispatched", target: "TR-000129", summary: "Dispatched with 385 / 400 q; carrier payout of ETB 180,950 created", ip: null },
  { id: "a35", at: "2026-10-09T15:42:00Z", actor: { name: "Tana Link Brokers", role: "broker" }, category: "partner", action: "broker.registered", target: "BR-1152", summary: "Self sign-up via phone OTP; awaiting approval", ip: "196.190.12.88" },
  { id: "a34", at: "2026-10-09T14:05:00Z", actor: { name: "Samuel Girma", role: "admin" }, category: "settings", action: "settings.updated", target: "Fees & settlement", summary: "Platform fee changed from 3.0% to 3.5%", ip: "196.188.42.17" },
  { id: "a33", at: "2026-10-09T11:30:00Z", actor: { name: "Horn Logistics Ltd", role: "broker" }, category: "trip", action: "allocation.created", target: "TR-000131", summary: "Allocated LD-000250 (150 q) — trip now full", ip: "197.156.70.21" },
  { id: "a32", at: "2026-10-09T10:15:00Z", actor: { name: "TransHorn Freight PLC", role: "carrier" }, category: "partner", action: "document.uploaded", target: "CR-2026", summary: "Uploaded cross-border operating permit for review", ip: null },
  { id: "a31", at: "2026-10-09T04:40:00Z", actor: { name: "Rift Valley Trucking", role: "carrier" }, category: "trip", action: "trip.dispatched", target: "TR-000127", summary: "Dispatched with 160 / 200 q", ip: null },
  { id: "a30", at: "2026-10-08T16:50:00Z", actor: { name: "Hanna Tesfaye", role: "agent" }, category: "trip", action: "trip.cancelled", target: "TR-000121", summary: "Carrier truck failed inspection; LD-000254 returned to booked", ip: "196.188.42.30" },
  { id: "a29", at: "2026-10-08T14:30:00Z", actor: { name: "Samuel Girma", role: "admin" }, category: "settlement", action: "payout.recorded", target: "TR-000124", summary: "Carrier payout ETB 147,200 paid via telebirr (TB-5534019)", ip: "196.188.42.17" },
  { id: "a28", at: "2026-10-08T08:15:00Z", actor: { name: "Dawit Bekele", role: "agent" }, category: "settlement", action: "charge.recorded", target: "TR-000124-LD-000240", summary: "Partial cash payment ETB 30,000 from Sidama Cargo Partners", ip: "196.188.42.51" },
  { id: "a27", at: "2026-10-08T07:30:00Z", actor: { name: "Samuel Girma", role: "admin" }, category: "partner", action: "carrier.status_changed", target: "CR-2040", summary: "Gojjam Express Trucking set to inactive", ip: "196.188.42.17" },
  { id: "a26", at: "2026-10-07T13:30:00Z", actor: { name: "Hanna Tesfaye", role: "agent" }, category: "load", action: "load.posted", target: "LD-000249", summary: "Posted on behalf of Dire Dawa Textile SC", ip: "196.188.42.30" },
  { id: "a25", at: "2026-10-07T11:20:00Z", actor: { name: "Samuel Girma", role: "admin" }, category: "settlement", action: "charge.recorded", target: "TR-000124-LD-000239", summary: "Broker charge paid by bank transfer (CBE-99032)", ip: "196.188.42.17" },
  { id: "a24", at: "2026-10-06T09:00:00Z", actor: { name: "system", role: "system" }, category: "load", action: "quote.expired", target: "LD-000233", summary: "1 quote expired after 48 h without a response", ip: null },
  { id: "a23", at: "2026-10-05T18:02:00Z", actor: { name: "Mekdes Alemu", role: "agent" }, category: "auth", action: "auth.login_failed", target: "Staff #4", summary: "5 failed password attempts — account locked", ip: "102.218.50.9" },
  { id: "a22", at: "2026-10-05T17:40:00Z", actor: { name: "Samuel Girma", role: "admin" }, category: "partner", action: "broker.suspended", target: "BR-1078", summary: "Selam Cargo Agents suspended: unpaid charges over 30 days", ip: "196.188.42.17" },
  { id: "a21", at: "2026-10-02T09:00:00Z", actor: { name: "Samuel Girma", role: "admin" }, category: "load", action: "load.rejected", target: "LD-000234", summary: "Rejected duplicate listing of LD-000231", ip: "196.188.42.17" },
  { id: "a20", at: "2026-09-02T08:00:00Z", actor: { name: "Hanna Tesfaye", role: "agent" }, category: "partner", action: "broker.approved", target: "BR-1149", summary: "Merkato Freight Agents approved after document check", ip: "196.188.42.30" },
  { id: "a19", at: "2026-08-21T10:10:00Z", actor: { name: "Samuel Girma", role: "admin" }, category: "partner", action: "carrier.blacklisted", target: "CR-2042", summary: "Blue Nile Logistics blacklisted: cargo diverted on TR-000064", ip: "196.188.42.17" },
];
