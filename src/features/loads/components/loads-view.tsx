"use client";

import { useState } from "react";
import { Clock, PackageCheck, PackageOpen, TriangleAlert, Truck } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { RouteLabel, TwoLine } from "@/components/data-display/table-cells";
import { Select } from "@/components/ui/select";
import { formatDate, formatETB, formatQ } from "@/lib/format";
import { lanes, loads, type Load, type LoadStatus } from "@/sample-data/operations";
import { LoadDetail } from "./load-detail";

const inStatus =
  (...statuses: LoadStatus[]) =>
  (load: Load) =>
    statuses.includes(load.status);

const tabs: TableTab<Load>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "open", label: "Open for quotes", match: inStatus("posted", "quoted") },
  { value: "booked", label: "Booked", match: inStatus("booked") },
  { value: "allocated", label: "Allocated", match: inStatus("allocated") },
  { value: "moving", label: "On the road", match: inStatus("dispatched", "picked_up", "in_transit") },
  { value: "delivered", label: "Delivered", match: inStatus("delivered", "pod_received", "invoiced", "settled") },
  { value: "closed", label: "Cancelled", match: inStatus("cancelled", "rejected") },
  { value: "exceptions", label: "Exceptions", match: (l) => Boolean(l.exception), tone: "warning" },
];

const columns: Column<Load>[] = [
  {
    key: "ref",
    header: "Load",
    cell: (l) => <TwoLine primary={<span className="font-mono text-xs">{l.ref}</span>} secondary={formatDate(l.postedAt)} />,
    sortValue: (l) => l.ref,
  },
  {
    key: "shipper",
    header: "Shipper",
    cell: (l) => <TwoLine primary={l.shipper.name} secondary={l.shipper.code} />,
    sortValue: (l) => l.shipper.name,
  },
  {
    key: "lane",
    header: "Lane",
    cell: (l) => <RouteLabel origin={l.lane.originCity} destination={l.lane.destinationCity} />,
  },
  {
    key: "cargo",
    header: "Cargo",
    cell: (l) => (
      <div>
        <p>{l.cargo}</p>
        <span className="badge badge-ghost badge-sm mt-1">{formatQ(l.weightQ)}</span>
      </div>
    ),
    sortValue: (l) => l.weightQ,
  },
  {
    key: "broker",
    header: "Broker",
    cell: (l) =>
      l.broker ? (
        <TwoLine primary={<span className="font-normal">{l.broker.name}</span>} secondary={l.broker.code} />
      ) : (
        <span className="text-xs text-base-content/50">
          {l.quotes.length === 0 ? "No quotes yet" : `${l.quotes.length} quotes · best ${formatETB(Math.min(...l.quotes.map((q) => q.amount)))}`}
        </span>
      ),
  },
  {
    key: "sellRate",
    header: "Sell rate",
    className: "text-right tabular-nums",
    cell: (l) => (l.sellRate ? formatETB(l.sellRate) : "—"),
    sortValue: (l) => l.sellRate,
  },
  {
    key: "trip",
    header: "Trip",
    cell: (l) =>
      l.tripRef ? (
        <span className="font-mono text-xs font-medium text-primary">{l.tripRef}</span>
      ) : (
        <span className="text-xs text-base-content/50">—</span>
      ),
    sortValue: (l) => l.tripRef,
  },
  {
    key: "status",
    header: "Status",
    cell: (l) => (
      <div className="flex flex-col items-start gap-1">
        <StatusBadge status={l.status} />
        {l.exception && (
          <span className="flex max-w-48 items-start gap-1 text-xs text-warning">
            <TriangleAlert className="mt-0.5 size-3 shrink-0" aria-hidden />
            {l.exception}
          </span>
        )}
      </div>
    ),
    sortValue: (l) => l.status,
  },
];

const searchText = (l: Load) => [
  l.ref,
  l.shipper.name,
  l.broker?.name,
  l.lane.originCity,
  l.lane.destinationCity,
  l.cargo,
  l.tripRef,
];

const count = (match: (l: Load) => boolean) => loads.filter(match).length;

export function LoadsView() {
  const [laneId, setLaneId] = useState("");
  const [selected, setSelected] = useState<Load | null>(null);

  const openQ = loads.filter(inStatus("posted", "quoted"));
  const moving = loads.filter(inStatus("dispatched", "picked_up", "in_transit"));

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Open for quotes"
          value={openQ.length}
          icon={<PackageOpen className="size-5" aria-hidden />}
          hint={`${openQ.reduce((n, l) => n + l.quotes.length, 0)} quotes from brokers · ${count(inStatus("posted"))} without any`}
        />
        <StatCard
          label="Booked, awaiting trip"
          value={count(inStatus("booked"))}
          icon={<Clock className="size-5" aria-hidden />}
          hint={`${formatQ(loads.filter(inStatus("booked")).reduce((n, l) => n + l.weightQ, 0))} to consolidate`}
        />
        <StatCard
          label="On the road"
          value={moving.length}
          icon={<Truck className="size-5" aria-hidden />}
          hint={`${formatQ(moving.reduce((n, l) => n + l.weightQ, 0))} moving · ${count(inStatus("allocated"))} allocated next`}
        />
        <StatCard
          label="Delivered"
          value={count(inStatus("delivered", "pod_received", "invoiced", "settled"))}
          icon={<PackageCheck className="size-5" aria-hidden />}
          hint={`${count(inStatus("delivered"))} awaiting POD · ${count(inStatus("settled"))} settled`}
        />
      </section>

      <FilterableTable
        title="All loads"
        subtitle="Click a load to see its quotes and status history"
        rows={loads}
        columns={columns}
        getRowId={(l) => l.id}
        searchText={searchText}
        searchPlaceholder="Search ref, shipper, broker, cargo…"
        tabs={tabs}
        filter={laneId ? (l) => l.lane.id === laneId : undefined}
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
        noun="loads"
      />

      <LoadDetail load={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
