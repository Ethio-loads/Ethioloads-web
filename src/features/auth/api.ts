import { apiClient } from "@/lib/api-client";
import type { LoginInput } from "./schemas";
import type { AuthResponse, LoginResponse, User } from "./types";

export async function login(input: LoginInput): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>("/auth/login", input);
  return data;
}

export async function me(): Promise<Omit<User, "mustChangePassword"> & { mustChangePassword: boolean }> {
  const { data } = await apiClient.get<User>("/auth/me");
  return data;
}

export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: true }> {
  const { data } = await apiClient.post<{ ok: true }>("/auth/change-password", input);
  return data;
}

// /auth/register does not exist on the backend. Broker/shipper/carrier
// accounts are created by an admin via POST /admin/* and handed a temporary
// password. See /register page for the "how to join" copy.