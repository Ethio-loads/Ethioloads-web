import { House, MessageSquareQuote, Package, Store, Truck } from "lucide-react";
import { isPortalNavItemActive, type PortalNavItem, type PortalPage } from "./navigation-portal";

// A9 broker portal menu. Separate from config/navigation.ts (the admin
// console's menu), which the broker portal never reads.

export type BrokerNavItem = PortalNavItem;

export const BROKER_HOME = "/broker";

export const brokerNavItems: BrokerNavItem[] = [
  {
    href: BROKER_HOME,
    label: "Home",
    shortLabel: "Home",
    icon: House,
    title: "Home",
    description: "Here's what needs your attention today.",
  },
  {
    href: "/broker/marketplace",
    label: "Marketplace",
    shortLabel: "Market",
    icon: Store,
    title: "Marketplace",
    description: "Loads open for quotes from every broker.",
  },
  {
    href: "/broker/trips",
    label: "Open trips",
    shortLabel: "Trips",
    icon: Truck,
    title: "Open trips",
    description: "Trucks with space, and who drives them.",
  },
  {
    href: "/broker/quotes",
    label: "My quotes",
    shortLabel: "Quotes",
    icon: MessageSquareQuote,
    title: "My quotes",
    description: "Loads you quoted on, and where each negotiation stands.",
  },
  {
    href: "/broker/loads",
    label: "My loads",
    shortLabel: "Loads",
    icon: Package,
    title: "My loads",
    description: "Loads you won, from booked to delivered.",
  },
];

/** Not in the menu: opened from the gear icon / account menu in the top bar. */
export const brokerSettingsPage: PortalPage = {
  href: "/broker/settings",
  title: "Settings",
  description: "Your display preferences, account details and password.",
};

export function isBrokerNavItemActive(item: BrokerNavItem, pathname: string) {
  return isPortalNavItemActive(item, pathname, BROKER_HOME);
}
