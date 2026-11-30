import { House, MessageSquareQuote, Package } from "lucide-react";
import { isPortalNavItemActive, type PortalNavItem, type PortalPage } from "./navigation-portal";

// Shipper portal menu. Separate from config/navigation.ts (the admin
// console's menu), which the shipper portal never reads.

export const SHIPPER_HOME = "/shipper";

export const shipperNavItems: PortalNavItem[] = [
  {
    href: SHIPPER_HOME,
    label: "Home",
    shortLabel: "Home",
    icon: House,
    title: "Home",
    description: "Your loads and the offers waiting for you.",
  },
  {
    href: "/shipper/quotes",
    label: "Quotes",
    shortLabel: "Quotes",
    icon: MessageSquareQuote,
    title: "Quotes",
    description: "Loads open for quotes, and the offers brokers sent you.",
  },
  {
    href: "/shipper/loads",
    label: "My loads",
    shortLabel: "Loads",
    icon: Package,
    title: "My loads",
    description: "Every load you posted, from open for quotes to delivered.",
  },
];

/** Not in the menu: opened from the gear icon / account menu in the top bar. */
export const shipperSettingsPage: PortalPage = {
  href: "/shipper/settings",
  title: "Settings",
  description: "Your display preferences, account details and password.",
};

export function isShipperNavItemActive(item: PortalNavItem, pathname: string) {
  return isPortalNavItemActive(item, pathname, SHIPPER_HOME);
}
