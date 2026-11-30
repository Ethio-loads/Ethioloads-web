import { House, Route } from "lucide-react";
import { isPortalNavItemActive, type PortalNavItem, type PortalPage } from "./navigation-portal";

// Carrier portal menu. Separate from config/navigation.ts (the admin
// console's menu), which the carrier portal never reads.

export const CARRIER_HOME = "/carrier";

export const carrierNavItems: PortalNavItem[] = [
  {
    href: CARRIER_HOME,
    label: "Home",
    shortLabel: "Home",
    icon: House,
    title: "Home",
    description: "Your trucks today: what's loading, leaving and on the road.",
  },
  {
    href: "/carrier/trips",
    label: "My trips",
    shortLabel: "Trips",
    icon: Route,
    title: "My trips",
    description: "Every trip you posted, from loading to completed.",
  },
];

/** Not in the menu: opened from the gear icon / account menu in the top bar. */
export const carrierSettingsPage: PortalPage = {
  href: "/carrier/settings",
  title: "Settings",
  description: "Your display preferences, account details and password.",
};

export function isCarrierNavItemActive(item: PortalNavItem, pathname: string) {
  return isPortalNavItemActive(item, pathname, CARRIER_HOME);
}
