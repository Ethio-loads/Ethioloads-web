"use client";

import { useMemo, useSyncExternalStore } from "react";
import { TOKEN_KEY } from "@/lib/api-client";
import type { AuthResponse, User } from "./types";

const USER_KEY = "ethio_load_user";
const SESSION_EVENT = "ethio-load-session";

export function saveSession({ token, user }: AuthResponse) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(SESSION_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(SESSION_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SESSION_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The logged-in user from localStorage, or null (always null during SSR). */
export function useCurrentUser(): User | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(USER_KEY),
    () => null,
  );
  return useMemo(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }, [raw]);
}
