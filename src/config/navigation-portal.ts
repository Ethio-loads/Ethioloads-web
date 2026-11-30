import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@/features/auth/types";

// Shared by the role portals (broker, shipper, and later carrier). Each portal
// keeps its own menu in config/navigation-<role>.ts; the admin console's menu
// (config/navigation.ts) is separate and never read by a portal.

export type PortalNavItem = {
  href: string;
  label: string;
  /** Shorter label for the phone bottom tab bar */
  shortLabel: string;
  icon: LucideIcon;
  /** Heading shown at the top of this page (Home shows a greeting instead) */
  title: string;
  /** One line under the heading */
  description: string;
};

/** A page reached from the gear icon / account menu, not from the menu. */
export type PortalPage = {
  href: string;
  title: string;
  description: string;
};

export function isPortalNavItemActive(item: PortalNavItem, pathname: string, home: string) {
  // Home is a prefix of every other item, so it only matches exactly.
  if (item.href === home) return pathname === home;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/**
 * Where each portal role lands after login. Roles not listed (admin, agent,
 * dispatcher) use the admin console at /dashboard.
 */
export const PORTAL_HOMES: Partial<Record<UserRole, string>> = {
  broker: "/broker",
  shipper: "/shipper",
  carrier: "/carrier",
};

export function homeFor(role: UserRole): string {
  return PORTAL_HOMES[role] ?? "/dashboard";
}
