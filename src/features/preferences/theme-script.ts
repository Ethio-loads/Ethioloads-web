// Shared by the root layout (server) and preferences.ts (client).
// Kept free of React imports so the server layout can import it.

// v2: "light" used to mean the brand theme; it's now "ethioload". A new key
// drops old saved values so nobody is stuck on daisyUI's plain light theme.
export const PREFERENCES_KEY = "ethio_load_preferences_v2";

/**
 * Inline script for <head>: applies the saved theme before first paint so the
 * page doesn't flash. Mirrors applyTheme() in preferences.ts.
 */
export const themeScript = `try{var p=JSON.parse(localStorage.getItem("${PREFERENCES_KEY}")||"{}");var t=p.theme||"ethioload";if(t==="system")document.documentElement.removeAttribute("data-theme");else document.documentElement.setAttribute("data-theme",t)}catch(e){}`;
