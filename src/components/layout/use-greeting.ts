"use client";

import { useSyncExternalStore } from "react";

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Time-of-day greeting; a neutral one during SSR so hydration matches. */
export function useGreeting() {
  return useSyncExternalStore(
    () => () => {},
    () => greetingForHour(new Date().getHours()),
    () => "Welcome back",
  );
}

/** "Good morning, Abebe" — or just "Good morning!" before the user is known. */
export function greetingTitle(greeting: string, fullName?: string | null) {
  const firstName = fullName?.trim().split(/\s+/)[0];
  return firstName ? `${greeting}, ${firstName}` : `${greeting}!`;
}
