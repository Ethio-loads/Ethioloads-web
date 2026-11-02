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

export async function registerBroker(input: {
  name: string;
  phone: string;
  password: string;
}): Promise<{ userId: string; phone: string; otpExpiresInMinutes: number }> {
  const { data } = await apiClient.post<{
    data: { userId: string; phone: string; otpExpiresInMinutes: number };
  }>("/auth/register-broker", input);
  return data.data;
}

export async function verifyBrokerOtp(input: {
  phone: string;
  code: string;
}): Promise<{ ok: true; phoneVerified: true }> {
  const { data } = await apiClient.post<{ data: { ok: true; phoneVerified: true } }>(
    "/auth/verify-broker-otp",
    input,
  );
  return data.data;
}

// /auth/register does not exist on the backend. Broker/shipper/carrier
// accounts are created by an admin via POST /admin/* and handed a temporary
// password. See /register page for the "how to join" copy.