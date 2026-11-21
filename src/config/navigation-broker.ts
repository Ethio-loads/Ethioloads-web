import { House, MessageSquareQuote, Package, Store, type LucideIcon } from "lucide-react";

// A9 broker portal menu. Separate from config/navigation.ts (the admin
// console's menu), which the broker portal never reads.

export type BrokerNavItem = {
  href: string;
  label: string;
  /** Shorter label for the phone bottom tab bar */
  shortLabel: string;
  icon: LucideIcon;
  /** Heading shown in the top bar on this page */
  title: string;
};

export const BROKER_HOME = "/broker";

export const brokerNavItems: BrokerNavItem[] = [
  { href: BROKER_HOME, label: "Home", shortLabel: "Home", icon: House, title: "Home" },
  {
    href: "/broker/marketplace",
    label: "Marketplace",
    shortLabel: "Market",
    icon: Store,
    title: "Marketplace",
  },
  {
    href: "/broker/quotes",
    label: "My quotes",
    shortLabel: "Quotes",
    icon: MessageSquareQuote,
    title: "My quotes",
  },
  {
    href: "/broker/loads",
    label: "My loads",
    shortLabel: "Loads",
    icon: Package,
    title: "My loads"
  },
];

export function isBrokerNavItemActive(item: BrokerNavItem, pathname: string) {
  // Home is a prefix of every other item, so it only matches exactly.
  if (item.href === BROKER_HOME) return pathname === BROKER_HOME;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
