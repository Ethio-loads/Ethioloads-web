"use client";

import { useState } from "react";
import { Clock, PackageCheck, PackageOpen, Plus, Truck } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { RouteLabel, TwoLine } from "@/components/data-display/table-cells";
import { Tabs } from "@/components/layout/tabs";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useCurrentUser } from "@/features/auth/session";
import { useLanes } from "@/features/lanes/hooks";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatETB, formatQ } from "@/lib/format";
import { useLoads } from "../hooks";
import type { Load, LoadStatus, LoadsScope } from "../types";
import { LoadDetail } from "./load-detail";
import { NewLoadModal } from "./new-load-modal";

// Roles that can post a load from the web (backend also allows agent and
// dispatcher, but only admins can list shippers to post for).
const CAN_POST_LOAD = new Set(["admin", "shipper"]);

const inStatus =
  (...statuses: LoadStatus[]) =>
    (load: Load) =>
      statuses.includes(load.status);

const weight = (loads: Load[]) => loads.reduce((n, l) => n + Number(l.weightQuintal), 0);

const tabs: TableTab<Load>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "open", label: "Open for quotes", match: inStatus("posted", "quoted") },
  { value: "booked", label: "Booked", match: inStatus("booked") },
  { value: "allocated", label: "Allocated", match: inStatus("allocated") },
  { value: "moving", label: "On the road", match: inStatus("dispatched", "picked_up", "in_transit") },
  { value: "delivered", label: "Delivered", match: inStatus("delivered", "pod_received", "invoiced", "settled") },
  { value: "closed", label: "Cancelled", match: inStatus("cancelled", "rejected") },
];

const columns: Column<Load>[] = [
  {
    key: "ref",
    header: "Load",
    cell: (l) => (
      <TwoLine primary={<span className="font-mono text-xs">{l.referenceNo}</span>} secondary={formatDate(l.createdAt)} />
    ),
    sortValue: (l) => l.referenceNo,
  },
  {
    key: "shipper",
    header: "Shipper",
    cell: (l) => (l.shipper ? <TwoLine primary={l.shipper.name} secondary={l.shipper.phone} /> : "—"),
    sortValue: (l) => l.shipper?.name,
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
        <p>{l.cargoDescription}</p>
        <span className="badge badge-ghost badge-sm mt-1">{formatQ(Number(l.weightQuintal))}</span>
      </div>
    ),
    sortValue: (l) => Number(l.weightQuintal),
  },
  {
    key: "broker",
    header: "Broker",
    cell: (l) =>
      l.broker ? (
        <TwoLine primary={<span className="font-normal">{l.broker.name}</span>} secondary={l.broker.phone} />
      ) : (
        <span className="text-xs text-base-content/50">
          {l.quoteCount ? `${l.quoteCount} quotes` : "No quotes yet"}
        </span>
      ),
  },
  {
    key: "sellRate",
    header: "Sell rate",
    className: "text-right tabular-nums",
    cell: (l) => (l.sellRate ? formatETB(Number(l.sellRate)) : "—"),
    sortValue: (l) => (l.sellRate ? Number(l.sellRate) : null),
  },
  {
    key: "trip",
    header: "Trip",
    cell: (l) =>
      l.trip?.truckPlate ? (
        <span className="font-mono text-xs font-medium text-primary">{l.trip.truckPlate}</span>
      ) : (
        <span className="text-xs text-base-content/50">—</span>
      ),
    sortValue: (l) => l.trip?.truckPlate,
  },
  {
    key: "status",
    header: "Status",
    cell: (l) => <StatusBadge status={l.status} />,
    sortValue: (l) => l.status,
  },
];

// Marketplace (broker, scope=market): the backend sends only the fields
// needed to price a load — no shipper, broker, money or trip — so only show
// the columns it fills.
const MARKET_COLUMN_KEYS = new Set(["ref", "lane", "cargo", "status"]);
const marketColumns = columns.filter((c) => MARKET_COLUMN_KEYS.has(c.key));

const marketTabs: TableTab<Load>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "posted", label: "No quotes yet", match: inStatus("posted") },
  { value: "quoted", label: "Being quoted", match: inStatus("quoted") },
];

const scopeTabs: { value: LoadsScope; label: string }[] = [
  { value: "market", label: "Marketplace" },
  { value: "mine", label: "My loads" },
];

const searchText = (l: Load) => [
  l.referenceNo,
  l.shipper?.name,
  l.broker?.name,
  l.lane.originCity,
  l.lane.destinationCity,
  l.cargoDescription,
  l.trip?.truckPlate,
];

export function LoadsView() {
  const user = useCurrentUser();
  const isBroker = user?.role === "broker";
  // Brokers land on the marketplace: that's where they find loads to quote.
  const [brokerScope, setBrokerScope] = useState<LoadsScope>("market");
  const scope: LoadsScope = isBroker ? brokerScope : "mine";
  const market = scope === "market";

  const { data, isLoading, isError, error } = useLoads(scope);
  const lanes = useLanes();
  const [laneId, setLaneId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const canPost = user !== null && CAN_POST_LOAD.has(user.role);

  const loads = data?.data ?? [];
  const count = (match: (l: Load) => boolean) => loads.filter(match).length;
  const openQ = loads.filter(inStatus("posted", "quoted"));
  const booked = loads.filter(inStatus("booked"));
  const moving = loads.filter(inStatus("dispatched", "picked_up", "in_transit"));
  const unquoted = openQ.filter((l) => !l.quoteCount).length;

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      {isBroker && (
        <Tabs
          variant="segmented"
          tabs={scopeTabs}
          value={brokerScope}
          onChange={(value) => setBrokerScope(value as LoadsScope)}
        />
      )}

      {!market && (
      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Open for quotes"
          value={openQ.length}
          icon={<PackageOpen className="size-5" aria-hidden />}
          hint={`${unquoted} without any quote`}
        />
        <StatCard
          label="Booked, awaiting trip"
          value={booked.length}
          icon={<Clock className="size-5" aria-hidden />}
          hint={`${formatQ(weight(booked))} to consolidate`}
        />
        <StatCard
          label="On the road"
          value={moving.length}
          icon={<Truck className="size-5" aria-hidden />}
          hint={`${formatQ(weight(moving))} moving · ${count(inStatus("allocated"))} allocated next`}
        />
        <StatCard
          label="Delivered"
          value={count(inStatus("delivered", "pod_received", "invoiced", "settled"))}
          icon={<PackageCheck className="size-5" aria-hidden />}
          hint={`${count(inStatus("delivered"))} awaiting POD · ${count(inStatus("settled"))} settled`}
        />
      </section>
      )}

      <FilterableTable
        // Remount on scope change so the active tab, search and page reset.
        key={scope}
        title={market ? "Marketplace" : isBroker ? "My loads" : "All loads"}
        subtitle={
          data && data.total > loads.length
            ? `Showing the newest ${loads.length} of ${data.total} loads`
            : market
              ? "Loads open for quotes — click one to send your price"
              : "Click a load to see its status history"
        }
        actions={
          canPost && (
            <Button size="sm" onClick={() => setPosting(true)}>
              <Plus className="size-4" aria-hidden />
              New load
            </Button>
          )
        }
        rows={loads}
        columns={market ? marketColumns : columns}
        getRowId={(l) => l.id}
        searchText={searchText}
        searchPlaceholder={market ? "Search ref, city, cargo…" : "Search ref, shipper, broker, cargo…"}
        tabs={market ? marketTabs : tabs}
        filter={laneId ? (l) => l.lane.id === laneId : undefined}
        filters={
          <Select
            aria-label="Filter by lane"
            className="w-auto"
            value={laneId}
            onChange={(e) => setLaneId(e.target.value)}
            placeholder="All lanes"
            options={(lanes.data?.data ?? []).map((lane) => ({
              value: lane.id,
              label: `${lane.originCity} → ${lane.destinationCity}`,
            }))}
          />
        }
        onRowClick={(l) => setSelectedId(l.id)}
        noun="loads"
        loading={isLoading}
        emptyMessage={
          loads.length === 0
            ? market
              ? "No loads open for quotes right now"
              : isBroker
                ? "You haven't won any loads yet"
                : "No loads posted yet"
            : undefined
        }
      />

      <LoadDetail loadId={selectedId} onClose={() => setSelectedId(null)} />
      {canPost && user && <NewLoadModal open={posting} onClose={() => setPosting(false)} user={user} />}
    </div>
  );
}
