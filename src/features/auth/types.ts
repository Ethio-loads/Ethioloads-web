export type StaffRole = "admin" | "agent";

export type User = {
  id: string;
  name: string;
  phone: string;
  role: StaffRole;
};

export type AuthResponse = {
  token: string;
  user: User;
};
