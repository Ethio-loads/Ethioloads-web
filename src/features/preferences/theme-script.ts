// Shared by the root layout (server) and preferences.ts (client).
// Kept free of React imports so the server layout can import it.

// v2: "light" used to mean the brand theme; it's now "ethioload". A new key
// drops old saved values so nobody is stuck on daisyUI's plain light theme.
export const PREFERENCES_KEY = "ethio_load_preferences_v2";

/** Themes users can pick. Keep in sync with the daisyUI themes in app/globals.css. */
export const THEMES = [
  { value: "ethioload", label: "Ethio Load" },
  { value: "ethioload-orange", label: "Ethio Load Orange" },
  { value: "night", label: "Night" },
  { value: "dim", label: "Dim" },
  { value: "corporate", label: "Corporate" },
] as const;

export type ThemeName = (typeof THEMES)[number]["value"];
export const DEFAULT_THEME: ThemeName = "ethioload";

export function isThemeName(value: unknown): value is ThemeName {
  return THEMES.some((theme) => theme.value === value);
}

const themeValues = JSON.stringify(THEMES.map((theme) => theme.value));

/**
 * Inline script for <head>: applies the saved theme before first paint so the
 * page doesn't flash. A theme that was removed (e.g. an old "nord" or "system")
 * falls back to the default. Mirrors applyTheme() in preferences.ts.
 */
export const themeScript = `try{var p=JSON.parse(localStorage.getItem("${PREFERENCES_KEY}")||"{}");var t=${themeValues}.indexOf(p.theme)>=0?p.theme:"${DEFAULT_THEME}";document.documentElement.setAttribute("data-theme",t)}catch(e){}`;
