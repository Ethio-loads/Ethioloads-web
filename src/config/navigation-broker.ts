import { House, MessageSquareQuote, Package, Store, type LucideIcon } from "lucide-react";

// A9 broker portal menu. Separate from config/navigation.ts (the admin
// console's menu), which the broker portal never reads.

export type BrokerNavItem = {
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
export const brokerSettingsPage = {
  href: "/broker/settings",
  title: "Settings",
  description: "Your display preferences, account details and password.",
};

export function isBrokerNavItemActive(item: BrokerNavItem, pathname: string) {
  // Home is a prefix of every other item, so it only matches exactly.
  if (item.href === BROKER_HOME) return pathname === BROKER_HOME;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
