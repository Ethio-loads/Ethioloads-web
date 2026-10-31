import { Badge, type BadgeColor } from "@/components/ui/badge";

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

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  return (
    <Badge color={statusColor[status] ?? "neutral"} className={`badge-soft ${className}`}>
      {formatStatus(status)}
    </Badge>
  );
}
