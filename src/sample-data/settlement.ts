// SAMPLE DATA: money records. Record-only — the platform pays each carrier once
// per trip (payout created at dispatch) and charges each broker per allocation.

import { allocations, trips, type Allocation, type PayStatus, type Trip } from "./operations";

export type PayMethod = "cash" | "telebirr" | "bank";

export type Payment = {
  status: PayStatus;
  method: PayMethod | null;
  /** ETB received / paid so far */
  paidAmount: number;
  paidAt: string | null;
  reference: string | null;
};

export type BrokerCharge = Payment & {
  id: string;
  allocation: Allocation;
  trip: Trip;
  total: number;
};

export type CarrierPayout = Payment & {
  id: string;
  trip: Trip;
  amount: number;
};

const unpaid: Payment = { status: "unpaid", method: null, paidAmount: 0, paidAt: null, reference: null };

// Payments already recorded, keyed by allocation id / trip ref.
const chargePayments: Record<string, Omit<Payment, "paidAmount"> & { paidAmount?: number }> = {
  "TR-000120-LD-000236": { status: "paid", method: "bank", paidAt: "2026-10-05T09:30:00Z", reference: "CBE-98811" },
  "TR-000120-LD-000237": { status: "paid", method: "bank", paidAt: "2026-10-05T09:42:00Z", reference: "CBE-98815" },
  "TR-000120-LD-000238": { status: "paid", method: "telebirr", paidAt: "2026-10-06T07:05:00Z", reference: "TB-5521873" },
  "TR-000124-LD-000239": { status: "paid", method: "bank", paidAt: "2026-10-07T11:20:00Z", reference: "CBE-99032" },
  "TR-000124-LD-000240": { status: "partial", method: "cash", paidAmount: 30000, paidAt: "2026-10-08T08:15:00Z", reference: "RCPT-0418" },
  "TR-000126-LD-000241": { status: "paid", method: "telebirr", paidAt: "2026-10-08T10:00:00Z", reference: "TB-5530442" },
};

const payoutPayments: Record<string, Omit<Payment, "paidAmount">> = {
  "TR-000120": { status: "paid", method: "bank", paidAt: "2026-10-06T12:00:00Z", reference: "CBE-98902" },
  "TR-000124": { status: "paid", method: "telebirr", paidAt: "2026-10-08T14:30:00Z", reference: "TB-5534019" },
};

export const brokerCharges: BrokerCharge[] = allocations.map((allocation) => {
  const total = allocation.costShare + allocation.platformFee;
  const recorded = chargePayments[allocation.id];
  return {
    id: allocation.id,
    allocation,
    trip: trips.find((t) => t.ref === allocation.tripRef)!,
    total,
    ...(recorded
      ? { ...recorded, paidAmount: recorded.paidAmount ?? total }
      : unpaid),
  };
});

const DISPATCHED: Trip["status"][] = ["dispatched", "in_transit", "completed"];

export const carrierPayouts: CarrierPayout[] = trips
  .filter((t) => DISPATCHED.includes(t.status))
  .map((trip) => {
    const recorded = payoutPayments[trip.ref];
    return {
      id: trip.ref,
      trip,
      amount: trip.payoutAmount,
      ...(recorded ? { ...recorded, paidAmount: trip.payoutAmount } : unpaid),
    };
  });
