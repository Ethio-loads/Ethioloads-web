"use client";

import { useState } from "react";
import { CalendarClock, Gauge, Plus, Route, Truck } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { FillBar, RouteLabel, TwoLine } from "@/components/data-display/table-cells";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useCurrentUser } from "@/features/auth/session";
import { useLanes } from "@/features/lanes/hooks";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatETB, formatNumber, formatQ } from "@/lib/format";
import { useTrips } from "../hooks";
import { addDays, addisToday, dayOf } from "../schemas";
import type { Trip, TripStatus } from "../types";
import { NewTripModal } from "./new-trip-modal";
import { TripDetail } from "./trip-detail";

// Roles that can post a trip from the web (backend also allows agent and
// dispatcher, but only admins can list carriers to post for).
const CAN_POST_TRIP = new Set(["admin", "carrier"]);

const inStatus =
  (...statuses: TripStatus[]) =>
  (trip: Trip) =>
    statuses.includes(trip.status);

const isLoadingTrip = inStatus("open", "filling", "full");

const used = (t: Trip) => Number(t.capacity.used);
const total = (t: Trip) => Number(t.capacity.total);
const remaining = (t: Trip) => Number(t.capacity.remaining);
const sum = (trips: Trip[], value: (t: Trip) => number) => trips.reduce((n, t) => n + value(t), 0);

const tabs: TableTab<Trip>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "loading", label: "Loading", match: isLoadingTrip },
  { value: "moving", label: "On the road", match: inStatus("dispatched", "in_transit") },
  { value: "completed", label: "Completed", match: inStatus("completed") },
  { value: "cancelled", label: "Cancelled", match: inStatus("cancelled") },
];

function buildColumns(today: string, rows: Trip[]): Column<Trip>[] {
  // The backend scopes fields by role; only show columns whose data came back.
  const showCarrier = rows.some((t) => t.carrier);
  const showPayout = rows.some((t) => t.costShareTotal !== undefined);

  const columns: (Column<Trip> | false)[] = [
    {
      key: "id",
      header: "Trip",
      cell: (t) => (
        <TwoLine
          primary={<span className="font-mono text-xs">#{t.id}</span>}
          secondary={`${t.allocations.length} load${t.allocations.length === 1 ? "" : "s"}`}
        />
      ),
      sortValue: (t) => Number(t.id),
    },
    {
      key: "truck",
      header: showCarrier ? "Carrier & truck" : "Truck",
      cell: (t) => (
        <TwoLine
          primary={t.carrier?.name ?? t.truckPlate ?? t.truckType ?? "—"}
          secondary={
            t.carrier
              ? [t.truckPlate, t.truckType].filter(Boolean).join(" · ")
              : t.truckPlate
                ? (t.truckType ?? undefined)
                : undefined
          }
        />
      ),
      sortValue: (t) => t.carrier?.name ?? t.truckPlate ?? t.truckType,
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
          {dayOf(t.departureDate) === today && isLoadingTrip(t) && (
            <p className="text-xs text-warning">Departs today</p>
          )}
        </div>
      ),
      sortValue: (t) => dayOf(t.departureDate),
    },
    {
      key: "fill",
      header: "Fill",
      cell: (t) => <FillBar value={used(t)} max={total(t)} label={`Trip ${t.id} fill`} />,
      sortValue: (t) => (total(t) > 0 ? used(t) / total(t) : 0),
    },
    {
      key: "rate",
      header: "Rate / q",
      className: "text-right tabular-nums",
      cell: (t) => formatETB(Number(t.ratePerQuintal)),
      sortValue: (t) => Number(t.ratePerQuintal),
    },
    showPayout && {
      key: "payout",
      header: "Carrier payout",
      className: "text-right tabular-nums",
      cell: (t) => (Number(t.costShareTotal) ? formatETB(Number(t.costShareTotal)) : "—"),
      sortValue: (t) => Number(t.costShareTotal ?? 0),
    },
    {
      key: "status",
      header: "Status",
      cell: (t) => <StatusBadge status={t.status} />,
      sortValue: (t) => t.status,
    },
  ];
  return columns.filter((c): c is Column<Trip> => c !== false);
}

const searchText = (t: Trip) => [
  `#${t.id}`,
  t.carrier?.name,
  t.truckPlate,
  t.truckType,
  t.lane.originCity,
  t.lane.destinationCity,
  ...t.allocations.map((a) => a.load.referenceNo),
];

export function TripsView() {
  const { data, isLoading, isError, error } = useTrips();
  const lanes = useLanes();
  const [laneId, setLaneId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const user = useCurrentUser();
  const canPost = user !== null && CAN_POST_TRIP.has(user.role);

  const today = addisToday();
  const in48h = addDays(today, 2);
  const trips = data?.data ?? [];
  const loading = trips.filter(isLoadingTrip);
  const moving = trips.filter(inStatus("dispatched", "in_transit"));
  const residual = sum(loading, remaining);
  const capacity = sum(loading, total);
  const departingSoon = loading.filter((t) => dayOf(t.departureDate) <= in48h);

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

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
          hint={
            capacity > 0
              ? `${Math.round(((capacity - residual) / capacity) * 100)}% of loading capacity sold`
              : "No trips loading"
          }
        />
        <StatCard
          label="Departing in 48 h"
          value={departingSoon.length}
          icon={<CalendarClock className="size-5" aria-hidden />}
          hint={`${formatQ(sum(departingSoon, remaining))} still unsold`}
        />
        <StatCard
          label="On the road"
          value={moving.length}
          icon={<Truck className="size-5" aria-hidden />}
          hint={`${formatQ(sum(moving, used))} in ${moving.reduce((n, t) => n + t.allocations.length, 0)} loads`}
        />
      </section>

      <FilterableTable
        title="Carrier trips"
        subtitle={
          data && data.total > trips.length
            ? `Showing the first ${trips.length} of ${data.total} trips by departure`
            : "Brokers consolidate won loads onto these trips. Click a trip for its allocations."
        }
        actions={
          canPost && (
            <Button size="sm" onClick={() => setPosting(true)}>
              <Plus className="size-4" aria-hidden />
              New trip
            </Button>
          )
        }
        rows={trips}
        columns={buildColumns(today, trips)}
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
            options={(lanes.data?.data ?? []).map((lane) => ({
              value: lane.id,
              label: `${lane.originCity} → ${lane.destinationCity}`,
            }))}
          />
        }
        onRowClick={(t) => setSelectedId(t.id)}
        noun="trips"
        loading={isLoading}
        emptyMessage={trips.length === 0 ? "No trips posted yet" : undefined}
        emptyAction={
          canPost &&
          trips.length === 0 && (
            <Button size="sm" onClick={() => setPosting(true)}>
              <Plus className="size-4" aria-hidden />
              Post the first trip
            </Button>
          )
        }
      />

      <TripDetail tripId={selectedId} onClose={() => setSelectedId(null)} />
      {canPost && user && <NewTripModal open={posting} onClose={() => setPosting(false)} user={user} />}
    </div>
  );
}
