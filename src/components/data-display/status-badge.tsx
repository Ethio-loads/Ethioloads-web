import type { BadgeColor } from "@/components/ui/badge";

// Statuses from the backend Prisma enums. Unknown values fall back to neutral.
const statusColor: Record<string, BadgeColor> = {
  // LoadStatus
  posted: "neutral",
  quoted: "info",
  booked: "info",
  allocated: "info",
  dispatched: "primary",
  picked_up: "primary",
  in_transit: "primary",
  delivered: "success",
  pod_received: "success",
  invoiced: "secondary",
  settled: "success",
  cancelled: "error",
  rejected: "error",
  // TripStatus
  open: "neutral",
  filling: "info",
  full: "warning",
  completed: "success",
  // QuoteStatus
  offered: "info",
  countered: "warning",
  accepted: "success",
  expired: "neutral",
  // PayStatus
  unpaid: "error",
  partial: "warning",
  paid: "success",
  // BrokerStatus / CarrierStatus
  pending: "warning",
  active: "success",
  suspended: "error",
  inactive: "neutral",
  blacklisted: "error",
};

function formatStatus(status: string) {
  const text = status.toLowerCase().replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

type StatusBadgeProps = {
  status: string;
  className?: string;
};

// Dot colors per badge color. Secondary is a pale surface color in the brand
// themes, so "invoiced" gets a darker dot that stays visible.
const dotClass: Record<BadgeColor, string> = {
  neutral: "bg-base-content/40",
  primary: "bg-primary",
  secondary: "bg-secondary-content/60",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
};

/** Colored dot + label, e.g. "● In transit". */
export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const color = statusColor[status] ?? "neutral";
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-sm whitespace-nowrap text-base-content/80 ${className}`}
    >
      <span className={`size-2 shrink-0 rounded-full ${dotClass[color]}`} aria-hidden />
      {formatStatus(status)}
    </span>
  );
}
