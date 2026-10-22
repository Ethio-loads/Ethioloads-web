import {
  Briefcase,
  Building2,
  Landmark,
  LayoutDashboard,
  Milestone,
  Package,
  Route,
  ScrollText,
  Truck,
  type LucideIcon,
} from "lucide-react";

export type NavBadge = {
  value: number;
  /** attention: needs admin action (e.g. pending approvals) */
  tone?: "default" | "attention";
};

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Heading shown in the top bar on this page */
  title: string;
  badge?: NavBadge;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

// Badge values are SAMPLE DATA until the backend has count endpoints.
export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, title: "Welcome back!" },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/loads", label: "Loads", icon: Package, title: "Loads", badge: { value: 148 } },
      { href: "/trips", label: "Trips", icon: Route, title: "Trips", badge: { value: 38 } },
      { href: "/lanes", label: "Lanes", icon: Milestone, title: "Lanes" },
    ],
  },
  {
    label: "Partners & network",
    items: [
      {
        href: "/brokers",
        label: "Brokers",
        icon: Briefcase,
        title: "Brokers",
        badge: { value: 1, tone: "attention" },
      },
      { href: "/carriers", label: "Carriers", icon: Truck, title: "Carriers" },
      { href: "/shippers", label: "Shippers", icon: Building2, title: "Shippers" },
    ],
  },
  {
    label: "Finance",
    items: [
      {
        href: "/settlement",
        label: "Settlement",
        icon: Landmark,
        title: "Settlement",
        badge: { value: 3, tone: "attention" },
      },
    ],
  },
  {
    label: "System",
    items: [{ href: "/audit-log", label: "Audit log", icon: ScrollText, title: "Audit log" }],
  },
];

export const navItems: NavItem[] = navGroups.flatMap((group) => group.items);

export function isNavItemActive(item: NavItem, pathname: string) {
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
