"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_THEME, PREFERENCES_KEY, isThemeName, type ThemeName } from "./theme-script";

// Per-browser display preferences (theme, table page size, density).
// Kept in localStorage: they are personal conveniences, not platform settings.

// The theme list lives in theme-script.ts so the first-paint script can check it too.
export { THEMES, type ThemeName } from "./theme-script";
export const PAGE_SIZES = [5, 10, 20, 50] as const;
export type TableDensity = "comfortable" | "compact";

export type Preferences = {
  theme: ThemeName;
  itemsPerPage: number;
  tableDensity: TableDensity;
};

export const DEFAULT_PREFERENCES: Preferences = {
  theme: DEFAULT_THEME,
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
      const saved: Partial<Preferences> = raw ? JSON.parse(raw) : {};
      cached = { ...DEFAULT_PREFERENCES, ...saved };
      // A theme that was removed from the list falls back to the default.
      if (!isThemeName(cached.theme)) cached = { ...cached, theme: DEFAULT_THEME };
    } catch {
      cached = DEFAULT_PREFERENCES;
    }
  }
  return cached;
}

export function applyTheme(theme: ThemeName) {
  document.documentElement.setAttribute("data-theme", theme);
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
