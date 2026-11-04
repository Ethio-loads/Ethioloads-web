export type ShipperRow = {
  userId: string;
  creditTerms: string | null;
  otpVerified: boolean;
  user: {
    id: string;
    name: string;
    phone: string;
    role: "shipper";
    active: boolean;
    createdAt: string;
  };
};

export type ShippersListResponse = {
  data: ShipperRow[];
  total: number;
  take: number;
  skip: number;
};

export type ListShippersParams = {
  q?: string;
  take?: number;
  skip?: number;
};