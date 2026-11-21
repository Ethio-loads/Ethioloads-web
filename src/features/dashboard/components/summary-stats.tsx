import { BadgeCheck, CalendarClock, Gauge, Landmark, Package, Truck, Weight } from "lucide-react";
import { StatCard, type StatTrend } from "@/components/data-display/stat-card";
import { formatCompactETB, formatETB, formatNumber, formatQ } from "@/lib/format";
import type { DashboardSummary } from "../types";

/** Week-over-week change in new loads; no chip when last week had none. */
function loadsTrend(thisWeek: number, lastWeek: number): StatTrend | undefined {
  if (lastWeek === 0) return undefined;
  const percent = Math.round(((thisWeek - lastWeek) / lastWeek) * 100);
  return {
    value: `${percent >= 0 ? "+" : ""}${percent}%`,
    direction: percent >= 0 ? "up" : "down",
    label: "new loads vs last week",
  };
}

export function SummaryStats({ stats }: { stats: DashboardSummary["stats"] }) {
  const { loads, trips, settlement } = stats;
  const l = loads.byStatus;
  const t = trips.byStatus;

  const capacity = Number(trips.loadingCapacityQuintal);
  const allocated = Number(trips.loadingAllocatedQuintal);
  const payload = Number(loads.payloadQuintal);

  return (
    <section
      aria-label="Summary"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 2xl:grid-cols-6"
    >
      <StatCard
        highlight
        label="Active loads"
        value={formatNumber(loads.active)}
        trend={loadsTrend(loads.createdThisWeek, loads.createdLastWeek)}
        hint={`${l.posted + l.quoted} open · ${l.booked + l.allocated} booked · ${l.dispatched + l.picked_up + l.in_transit} on the road`}
        icon={<Package aria-hidden />}
      />
      <StatCard
        label="Trips"
        value={formatNumber(trips.live)}
        hint={`${t.open} open · ${t.filling} filling · ${t.full} full · ${t.dispatched + t.in_transit} on the road`}
        icon={<Truck aria-hidden />}
      />
      <StatCard
        label="Freight payload"
        value={formatNumber(payload)}
        unit="q"
        // 1 quintal = 100 kg
        hint={`≈ ${formatNumber(payload / 10)} metric tons in active loads`}
        icon={<Weight aria-hidden />}
      />
      <StatCard
        label="Trip utilization"
        value={capacity > 0 ? formatNumber(Math.round((allocated / capacity) * 1000) / 10) : "—"}
        unit={capacity > 0 ? "%" : undefined}
        hint={capacity > 0 ? `${formatQ(capacity - allocated)} residual space` : "No trips loading"}
        icon={<Gauge aria-hidden />}
      />
      <StatCard
        label="Brokers pending"
        value={formatNumber(stats.brokersPending)}
        unit="to approve"
        hint={stats.brokersPending > 0 ? "Sign-ups waiting for admin approval" : "All caught up"}
        icon={<BadgeCheck aria-hidden />}
      />
      {settlement ? (
        <StatCard
          label="Owed to carriers"
          value={formatCompactETB(Number(settlement.carrierPayoutsDue))}
          unit="ETB"
          hint={`${settlement.carrierPayoutCount} unpaid payout${settlement.carrierPayoutCount === 1 ? "" : "s"} · ${formatETB(Number(settlement.brokerChargesDue))} to collect`}
          icon={<Landmark aria-hidden />}
        />
      ) : (
        // Agents and dispatchers don't see money; show what they act on instead.
        <StatCard
          label="Departing in 48 h"
          value={formatNumber(trips.departingSoon)}
          unit={trips.departingSoon === 1 ? "trip" : "trips"}
          hint={`${formatQ(Number(trips.departingSoonFreeQuintal))} still free`}
          icon={<CalendarClock aria-hidden />}
        />
      )}
    </section>
  );
}
