export type PayStatus = "unpaid" | "partial" | "paid";
export type PayMethod = "cash" | "telebirr" | "bank";

export type PayoutRow = {
  id: string;
  tripId: string;
  amount: string;
  paidAmount: string;
  method: PayMethod | null;
  status: PayStatus;
  paidAt: string | null;
  trip: {
    id: string;
    truckPlate: string;
    carrier: { id: string; name: string; phone: string };
  };
};

export type ChargeRow = {
  id: string;
  allocationId: string;
  brokerId: string;
  costShare: string;
  platformFee: string;
  paidAmount: string;
  status: PayStatus;
  paidAt: string | null;
  broker: { id: string; name: string; phone: string };
  allocation: {
    load: { referenceNo: string; cargoDescription: string };
  };
};

export type PayoutsListResponse = {
  data: PayoutRow[];
  total: number;
  take: number;
  skip: number;
};

export type ChargesListResponse = {
  data: ChargeRow[];
  total: number;
  take: number;
  skip: number;
};

export type RecordPaymentInput = {
  paidAmount: number;
  method?: PayMethod;
};