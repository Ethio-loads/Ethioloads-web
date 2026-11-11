export type CarrierStatus = "active" | "inactive" | "blacklisted";

export type CarrierRow = {
  userId: string;
  status: CarrierStatus;
  equipmentTypes: string[];
  reputationRating: number | null;
  whatsappFallback: boolean;
  otpVerified: boolean;
  user: {
    id: string;
    name: string;
    phone: string;
    role: "carrier";
    active: boolean;
    createdAt: string;
  };
};

export type CarriersListResponse = {
  data: CarrierRow[];
  total: number;
  take: number;
  skip: number;
};

export type ListCarriersParams = {
  status?: CarrierStatus;
  q?: string;
  take?: number;
  skip?: number;
};