"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatusBadge } from "@/components/data-display/status-badge";
import { RouteLabel, TwoLine } from "@/components/data-display/table-cells";
import { formatNumber } from "@/lib/format";
import type { LoadStatus } from "@/features/loads/types";
import type { LiveLoad } from "../types";

const inStatus =
  (...statuses: LoadStatus[]) =>
  (load: LiveLoad) =>
    statuses.includes(load.status);

const tabs: TableTab<LiveLoad>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "quotes", label: "Awaiting quotes", match: inStatus("posted", "quoted") },
  { value: "booked", label: "Booked", match: inStatus("booked") },
  { value: "allocated", label: "Allocated", match: inStatus("allocated") },
  { value: "moving", label: "On the road", match: inStatus("dispatched", "picked_up", "in_transit") },
  { value: "exceptions", label: "Exceptions", match: (l) => l.exception !== null, tone: "warning" },
];

function laneNote(load: LiveLoad) {
  const { corridor, distanceKm } = load.lane;
  if (corridor && distanceKm) return `${corridor} (${formatNumber(distanceKm)} km)`;
  if (corridor) return corridor;
  if (distanceKm) return `${formatNumber(distanceKm)} km`;
  return undefined;
}

/** Shown in the trip column while the load has no trip yet. */
function tripNote(load: LiveLoad) {
  if (!load.broker && (load.status === "posted" || load.status === "quoted")) {
    const n = load.quoteCount ?? 0;
    return n === 0 ? "No quotes yet" : `${n} broker quote${n === 1 ? "" : "s"} received`;
  }
  if (load.status === "booked") return "Awaiting a trip";
  return "—";
}

const columns: Column<LiveLoad>[] = [
  {
    key: "ref",
    header: "Load",
    className: "font-mono text-xs font-medium",
    cell: (l) => l.referenceNo,
    sortValue: (l) => l.referenceNo,
  },
  {
    key: "shipper",
    header: "Shipper",
    cell: (l) => (l.shipper ? <TwoLine primary={l.shipper.name} secondary={l.shipper.phone} /> : "—"),
    sortValue: (l) => l.shipper?.name ?? "",
  },
  {
    key: "broker",
    header: "Broker",
    cell: (l) =>
      l.broker ? (
        <div>
          <p>{l.broker.name}</p>
          <p className="text-xs text-base-content/50">{l.broker.phone}</p>
        </div>
      ) : (
        <span className="text-xs text-base-content/50">Open for quotes</span>
      ),
  },
  {
    key: "lane",
    header: "Lane",
    cell: (l) => (
      <RouteLabel origin={l.lane.originCity} destination={l.lane.destinationCity} note={laneNote(l)} />
    ),
  },
  {
    key: "cargo",
    header: "Cargo",
    cell: (l) => (
      <div>
        <p>{l.cargoDescription}</p>
        <span className="badge badge-ghost badge-sm mt-1">{formatNumber(Number(l.weightQuintal))} q</span>
      </div>
    ),
    sortValue: (l) => Number(l.weightQuintal),
  },
  {
    key: "trip",
    header: "Trip",
    cell: (l) =>
      l.trip ? (
        <div>
          <p className="font-mono text-xs font-medium text-primary">#{l.trip.id}</p>
          <p className="text-xs text-base-content/50">
            {l.trip.carrier?.name ?? "Carrier"}
            {l.trip.truckPlate && ` (${l.trip.truckPlate})`}
          </p>
        </div>
      ) : (
        <span className="text-xs text-base-content/50">{tripNote(l)}</span>
      ),
  },
  {
    key: "status",
    header: "Status",
    cell: (l) => (
      <div className="flex flex-col items-start gap-1">
        <StatusBadge status={l.status} />
        {l.exception && (
          <span className="flex items-start gap-1 text-xs text-warning">
            <TriangleAlert className="mt-0.5 size-3 shrink-0" aria-hidden />
            {l.exception}
          </span>
        )}
      </div>
    ),
    sortValue: (l) => l.status,
  },
];

const searchText = (l: LiveLoad) => [
  l.referenceNo,
  l.shipper?.name,
  l.broker?.name,
  l.lane.originCity,
  l.lane.destinationCity,
  l.cargoDescription,
  l.trip?.id,
  l.trip?.truckPlate,
  l.trip?.carrier?.name,
];

export function LiveLoadsTable({
  loads,
  total,
  loading,
}: {
  loads: LiveLoad[];
  total: number;
  loading?: boolean;
}) {
  return (
    <FilterableTable
      title="Live loads & allocations"
      subtitle={`Newest live loads · ${total} in progress across all lanes`}
      actions={
        <Link href="/loads" className="link link-hover text-sm text-base-content/60">
          View all
        </Link>
      }
      rows={loads}
      columns={columns}
      getRowId={(l) => l.id}
      searchText={searchText}
      searchPlaceholder="Filter loads…"
      tabs={tabs}
      noun="loads"
      loading={loading}
      // Dashboard preview: newest rows only; the full list is on /loads.
      limit={5}
      emptyMessage={loads.length === 0 ? "No live loads right now" : undefined}
    />
  );
}
