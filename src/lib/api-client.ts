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

// 401 on an authenticated request means the token is dead. Clear it so the
// app can redirect to login instead of showing "Something went wrong".
apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      typeof window !== "undefined"
    ) {
      const path = window.location.pathname;
      // Don't nuke the session on the login form's own 401 (bad password).
      if (path !== "/" && path !== "/login") {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem("ethio_load_user");
        window.dispatchEvent(new Event("ethio-load-session"));
      }
    }
    return Promise.reject(error);
  },
);

export type ApiErrorBody = {
  error: { code: string; message: string; details?: unknown };
};

/** Extracts the backend's error message from an axios error. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined;
    const message = data?.error?.message;
    if (typeof message === "string") return message;
    if (!error.response) return "Cannot reach the server.";
  }
  return "Something went wrong. Please try again.";
}

/** Extracts the backend's stable error code (e.g. "CONFLICT", "VALIDATION_ERROR"). */
export function getErrorCode(error: unknown): string | undefined {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined;
    return data?.error?.code;
  }
  return undefined;
}

/** Extracts field-level errors from a validation failure, if present. */
export function getErrorDetails(error: unknown): Record<string, string[]> | undefined {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorBody | undefined;
    const details = data?.error?.details;
    if (details && typeof details === "object") {
      return details as Record<string, string[]>;
    }
  }
  return undefined;
}