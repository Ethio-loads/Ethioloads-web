export type UserRole =
  | "admin"
  | "agent"
  | "dispatcher"
  | "shipper"
  | "carrier"
  | "broker";

export type ShipperProfile = {
  kind: "shipper";
  creditTerms: string | null;
};

export type CarrierProfile = {
  kind: "carrier";
  equipmentTypes: string[];
  reputationRating: number | null;
  status: "active" | "inactive" | "blacklisted";
};

export type BrokerProfile = {
  kind: "broker";
  status: "pending" | "active" | "suspended";
  base: "office" | "home" | null;
  approvedBy: string | null;
};

export type Profile = ShipperProfile | CarrierProfile | BrokerProfile;

export type User = {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  phoneVerified: boolean;
  mustChangePassword: boolean;
  profile: Profile | null;
};

export type AuthResponse = {
  token: string;
  user: User;
};

/** User shape returned by POST /auth/login (less detail than GET /auth/me). */
export type LoginResponse = {
  token: string;
  user: {
    id: string;
    name: string;
    phone: string;
    role: UserRole;
    mustChangePassword: boolean;
  };
};