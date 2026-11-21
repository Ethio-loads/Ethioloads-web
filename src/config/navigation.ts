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
  /** One line under the heading in the top bar */
  description?: string;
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
      {
        href: "/dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
        // The top bar replaces this with a greeting ("Good morning, Abebe").
        title: "Welcome back!",
        description: "Stay on top of loads, trips and settlement across every lane.",
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        href: "/loads",
        label: "Loads",
        icon: Package,
        title: "Loads",
        description: "Every load on the marketplace, from posting to settlement.",
        badge: { value: 148 },
      },
      {
        href: "/trips",
        label: "Trips",
        icon: Route,
        title: "Trips",
        description: "Carrier trips, their capacity and the loads allocated to them.",
        badge: { value: 38 },
      },
      {
        href: "/lanes",
        label: "Lanes",
        icon: Milestone,
        title: "Lanes",
        description: "The routes loads and trips run on.",
      },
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
        description: "Broker accounts, approvals and status.",
        badge: { value: 1, tone: "attention" },
      },
      {
        href: "/carriers",
        label: "Carriers",
        icon: Truck,
        title: "Carriers",
        description: "Carriers, their trucks and verification.",
      },
      {
        href: "/shippers",
        label: "Shippers",
        icon: Building2,
        title: "Shippers",
        description: "Companies that post loads on Ethio Load.",
      },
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
        description: "Shipper payments and carrier payouts, confirmed manually.",
        badge: { value: 3, tone: "attention" },
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        href: "/audit-log",
        label: "Audit log",
        icon: ScrollText,
        title: "Audit log",
        description: "Who changed what, and when.",
      },
    ],
  },
];

export const navItems: NavItem[] = navGroups.flatMap((group) => group.items);

export function isNavItemActive(item: NavItem, pathname: string) {
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
