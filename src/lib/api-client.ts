import axios from "axios";
import { env } from "@/config/env";

export const TOKEN_KEY = "ethio_load_token";

export const apiClient = axios.create({
  baseURL: env.apiUrl,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Pulls the server's error message out of an axios error, if there is one.
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    if (typeof message === "string") return message;
    if (!error.response) return "Cannot reach the server.";
  }
  return "Something went wrong. Please try again.";
}
