export type BrokerStatus = "pending" | "active" | "suspended";

export type BrokerRow = {
  userId: string;
  status: BrokerStatus;
  base: "office" | "home" | null;
  approvedBy: string | null;
  otpVerified: boolean;
  user: {
    id: string;
    name: string;
    phone: string;
    role: "broker";
    active: boolean;
    createdAt: string;
  };
};

export type BrokersListResponse = {
  data: BrokerRow[];
  total: number;
  take: number;
  skip: number;
};

export type ListBrokersParams = {
  status?: BrokerStatus;
  q?: string;
  take?: number;
  skip?: number;
};