"use client";

import { useState } from "react";
import { CalendarClock, Gauge, Route, Truck } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { FillBar, RouteLabel, TwoLine } from "@/components/data-display/table-cells";
import { Select } from "@/components/ui/select";
import { formatDate, formatETB, formatNumber, formatQ } from "@/lib/format";
import { lanes, trips, type Trip, type TripStatus } from "@/sample-data/operations";
import { TripDetail } from "./trip-detail";

// Sample data is pinned to this date.
const TODAY = "2026-10-10";
const IN_48_HOURS = "2026-10-12";

const inStatus =
  (...statuses: TripStatus[]) =>
  (trip: Trip) =>
    statuses.includes(trip.status);

const isLoading = inStatus("open", "filling", "full");

const tabs: TableTab<Trip>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "loading", label: "Loading", match: isLoading },
  { value: "moving", label: "On the road", match: inStatus("dispatched", "in_transit") },
  { value: "completed", label: "Completed", match: inStatus("completed") },
  { value: "cancelled", label: "Cancelled", match: inStatus("cancelled") },
];

const columns: Column<Trip>[] = [
  {
    key: "ref",
    header: "Trip",
    cell: (t) => (
      <TwoLine
        primary={<span className="font-mono text-xs">{t.ref}</span>}
        secondary={`${t.allocations.length} load${t.allocations.length === 1 ? "" : "s"}`}
      />
    ),
    sortValue: (t) => t.ref,
  },
  {
    key: "carrier",
    header: "Carrier & truck",
    cell: (t) => <TwoLine primary={t.carrier.name} secondary={`${t.truckPlate} · ${t.truckType}`} />,
    sortValue: (t) => t.carrier.name,
  },
  {
    key: "lane",
    header: "Lane",
    cell: (t) => <RouteLabel origin={t.lane.originCity} destination={t.lane.destinationCity} />,
  },
  {
    key: "departure",
    header: "Departure",
    cell: (t) => (
      <div>
        <p>{formatDate(t.departureDate)}</p>
        {t.departureDate === TODAY && isLoading(t) && (
          <p className="text-xs text-warning">Departs today</p>
        )}
      </div>
    ),
    sortValue: (t) => t.departureDate,
  },
  {
    key: "fill",
    header: "Fill",
    cell: (t) => <FillBar value={t.allocatedQ} max={t.capacityQ} label={`${t.ref} fill`} />,
    sortValue: (t) => t.allocatedQ / t.capacityQ,
  },
  {
    key: "rate",
    header: "Rate / q",
    className: "text-right tabular-nums",
    cell: (t) => formatETB(t.ratePerQuintal),
    sortValue: (t) => t.ratePerQuintal,
  },
  {
    key: "payout",
    header: "Carrier payout",
    className: "text-right tabular-nums",
    cell: (t) => (t.payoutAmount ? formatETB(t.payoutAmount) : "—"),
    sortValue: (t) => t.payoutAmount,
  },
  {
    key: "status",
    header: "Status",
    cell: (t) => <StatusBadge status={t.status} />,
    sortValue: (t) => t.status,
  },
];

const searchText = (t: Trip) => [
  t.ref,
  t.carrier.name,
  t.truckPlate,
  t.lane.originCity,
  t.lane.destinationCity,
  ...t.allocations.map((a) => a.load.ref),
];

export function TripsView() {
  const [laneId, setLaneId] = useState("");
  const [selected, setSelected] = useState<Trip | null>(null);

  const loading = trips.filter(isLoading);
  const moving = trips.filter(inStatus("dispatched", "in_transit"));
  const residual = loading.reduce((n, t) => n + t.capacityQ - t.allocatedQ, 0);
  const capacity = loading.reduce((n, t) => n + t.capacityQ, 0);
  const departingSoon = loading.filter((t) => t.departureDate <= IN_48_HOURS);

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Loading"
          value={loading.length}
          icon={<Route className="size-5" aria-hidden />}
          hint={`${loading.filter(inStatus("open")).length} open · ${loading.filter(inStatus("filling")).length} filling · ${loading.filter(inStatus("full")).length} full`}
        />
        <StatCard
          label="Residual space"
          value={formatNumber(residual)}
          unit="q"
          icon={<Gauge className="size-5" aria-hidden />}
          hint={`${Math.round(((capacity - residual) / capacity) * 100)}% of loading capacity sold`}
        />
        <StatCard
          label="Departing in 48 h"
          value={departingSoon.length}
          icon={<CalendarClock className="size-5" aria-hidden />}
          hint={`${formatQ(departingSoon.reduce((n, t) => n + t.capacityQ - t.allocatedQ, 0))} still unsold`}
        />
        <StatCard
          label="On the road"
          value={moving.length}
          icon={<Truck className="size-5" aria-hidden />}
          hint={`${formatQ(moving.reduce((n, t) => n + t.allocatedQ, 0))} in ${moving.reduce((n, t) => n + t.allocations.length, 0)} loads`}
        />
      </section>

      <FilterableTable
        title="Carrier trips"
        subtitle="Brokers consolidate won loads onto these trips. Click a trip for its allocations."
        rows={trips}
        columns={columns}
        getRowId={(t) => t.id}
        searchText={searchText}
        searchPlaceholder="Search trip, carrier, plate, load…"
        tabs={tabs}
        filter={laneId ? (t) => t.lane.id === laneId : undefined}
        filters={
          <Select
            aria-label="Filter by lane"
            className="w-auto"
            value={laneId}
            onChange={(e) => setLaneId(e.target.value)}
            placeholder="All lanes"
            options={lanes.map((lane) => ({
              value: lane.id,
              label: `${lane.originCity} → ${lane.destinationCity}`,
            }))}
          />
        }
        onRowClick={setSelected}
        noun="trips"
      />

      <TripDetail trip={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
