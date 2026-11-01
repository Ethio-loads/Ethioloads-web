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
import type { UserRole } from "@/features/auth/types";

export type NavBadge = {
  value: number;
  tone?: "default" | "attention";
};

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  title: string;
  badge?: NavBadge;
  /** Roles allowed to see and open this item. Omit for "all authenticated". */
  roles?: UserRole[];
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

const ADMIN_ONLY: UserRole[] = ["admin"];
const STAFF: UserRole[] = ["admin", "agent", "dispatcher"];
const SHIPPER_ONLY: UserRole[] = ["shipper"];
const BROKER_ONLY: UserRole[] = ["broker"];
const CARRIER_ONLY: UserRole[] = ["carrier"];
const BROKER_OR_STAFF: UserRole[] = ["admin", "agent", "dispatcher", "broker"];
const SHIPPER_OR_STAFF: UserRole[] = ["admin", "agent", "dispatcher", "shipper"];
const CARRIER_OR_STAFF: UserRole[] = ["admin", "agent", "dispatcher", "carrier"];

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
      {
        href: "/loads",
        label: "Loads",
        icon: Package,
        title: "Loads",
        roles: [...SHIPPER_OR_STAFF, ...BROKER_ONLY],
      },
      {
        href: "/trips",
        label: "Trips",
        icon: Route,
        title: "Trips",
        roles: [...CARRIER_OR_STAFF, ...BROKER_ONLY],
      },
      {
        href: "/lanes",
        label: "Lanes",
        icon: Milestone,
        title: "Lanes",
        // roles: ADMIN_ONLY,
      },
    ],
  },
  {
    label: "Partners & network",
    items: [
      { href: "/brokers", label: "Brokers", icon: Briefcase, title: "Brokers", roles: ADMIN_ONLY },
      { href: "/carriers", label: "Carriers", icon: Truck, title: "Carriers", roles: ADMIN_ONLY },
      { href: "/shippers", label: "Shippers", icon: Building2, title: "Shippers", roles: ADMIN_ONLY },
    ],
  },
  {
    label: "Finance",
    items: [
      { href: "/settlement", label: "Settlement", icon: Landmark, title: "Settlement", roles: ADMIN_ONLY },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/audit-log", label: "Audit log", icon: ScrollText, title: "Audit log", roles: ADMIN_ONLY },
    ],
  },
];

export const navItems: NavItem[] = navGroups.flatMap((group) => group.items);

export function isNavItemActive(item: NavItem, pathname: string) {
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Filter nav groups down to items the given role can see. */
export function navGroupsForRole(role: UserRole | null): NavGroup[] {
  if (!role) return [];
  return navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
    }))
    .filter((group) => group.items.length > 0);
}