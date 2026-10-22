"use client";

import { useSyncExternalStore } from "react";
import { PREFERENCES_KEY } from "./theme-script";

// Per-browser display preferences (theme, table page size, density).
// Kept in localStorage: they are personal conveniences, not platform settings.

export const THEMES = [
  { value: "ethioload", label: "Ethio Load" },
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "night", label: "Night" },
  { value: "dim", label: "Dim" },
  { value: "business", label: "Business" },
  { value: "nord", label: "Nord" },
  { value: "corporate", label: "Corporate" },
  { value: "emerald", label: "Emerald" },
  { value: "winter", label: "Winter" },
  { value: "lofi", label: "Lo-Fi" },
] as const;

export type ThemeName = (typeof THEMES)[number]["value"];
export const PAGE_SIZES = [5, 10, 20, 50] as const;
export type TableDensity = "comfortable" | "compact";

export type Preferences = {
  theme: ThemeName;
  itemsPerPage: number;
  tableDensity: TableDensity;
};

export const DEFAULT_PREFERENCES: Preferences = {
  theme: "ethioload",
  itemsPerPage: 10,
  tableDensity: "comfortable",
};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached: Preferences = DEFAULT_PREFERENCES;

function read(): Preferences {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(PREFERENCES_KEY);
  } catch {
    return DEFAULT_PREFERENCES;
  }
  // Same string → same object, so useSyncExternalStore doesn't loop.
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = { ...DEFAULT_PREFERENCES, ...(raw ? JSON.parse(raw) : {}) };
    } catch {
      cached = DEFAULT_PREFERENCES;
    }
  }
  return cached;
}

export function applyTheme(theme: ThemeName) {
  // "system": no attribute, so daisyUI follows prefers-color-scheme.
  if (theme === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
}

export function updatePreferences(patch: Partial<Preferences>) {
  const next = { ...read(), ...patch };
  try {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: still apply for this page view.
    cachedRaw = JSON.stringify(next);
    cached = next;
  }
  if (patch.theme) applyTheme(patch.theme);
  listeners.forEach((listener) => listener());
}

export function resetPreferences() {
  updatePreferences(DEFAULT_PREFERENCES);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function usePreferences(): Preferences {
  // Defaults on the server, then the saved values after hydration.
  return useSyncExternalStore(subscribe, read, () => DEFAULT_PREFERENCES);
}
