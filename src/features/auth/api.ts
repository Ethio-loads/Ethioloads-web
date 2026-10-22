import { apiClient } from "@/lib/api-client";
import type { LoginInput, RegisterInput } from "./schemas";
import type { AuthResponse } from "./types";

export async function login(input: LoginInput) {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", input);
  return data;
}

export async function register(input: RegisterInput) {
  const { name, phone, password } = input;
  const { data } = await apiClient.post<AuthResponse>("/auth/register", {
    name,
    phone,
    password,
  });
  return data;
}
