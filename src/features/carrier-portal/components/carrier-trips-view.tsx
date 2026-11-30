"use client";

import { useState } from "react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatusBadge } from "@/components/data-display/status-badge";
import { FillBar, RouteLabel, TwoLine } from "@/components/data-display/table-cells";
import { useTrips } from "@/features/trips/hooks";
import { addisToday, dayOf } from "@/features/trips/schemas";
import type { Trip } from "@/features/trips/types";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatETB } from "@/lib/format";
import { departurePassed, inStatus, isLoadingTrip, isOnTheRoad, total, used } from "../trips";
import { CarrierTripDetail } from "./carrier-trip-detail";

const tabs: TableTab<Trip>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "loading", label: "Loading", match: isLoadingTrip },
  { value: "late", label: "Departure passed", match: (t) => departurePassed(t), tone: "warning" },
  { value: "moving", label: "On the road", match: isOnTheRoad },
  { value: "completed", label: "Completed", match: inStatus("completed") },
  { value: "cancelled", label: "Cancelled", match: inStatus("cancelled") },
];

function buildColumns(today: string): Column<Trip>[] {
  return [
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
      header: "Truck",
      cell: (t) => (
        <TwoLine
          primary={<span className="font-mono text-xs">{t.truckPlate ?? "—"}</span>}
          secondary={t.truckType ?? undefined}
        />
      ),
      sortValue: (t) => t.truckPlate,
    },
    {
      key: "lane",
      header: "Lane",
      cell: (t) => <RouteLabel origin={t.lane.originCity} destination={t.lane.destinationCity} />,
      sortValue: (t) => `${t.lane.originCity} ${t.lane.destinationCity}`,
    },
    {
      key: "departure",
      header: "Departure",
      cell: (t) => (
        <div>
          <p>{formatDate(t.departureDate)}</p>
          {isLoadingTrip(t) && dayOf(t.departureDate) === today && (
            <p className="text-xs text-warning">Departs today</p>
          )}
          {departurePassed(t, today) && <p className="text-xs text-warning">Not dispatched yet</p>}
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
    {
      key: "status",
      header: "Status",
      cell: (t) => <StatusBadge status={t.status} />,
      sortValue: (t) => t.status,
    },
  ];
}

const searchText = (t: Trip) => [
  `#${t.id}`,
  t.truckPlate,
  t.truckType,
  t.lane.originCity,
  t.lane.destinationCity,
  ...t.allocations.map((a) => a.load.referenceNo),
];

/** The carrier's own trips (GET /trips, scoped to them by the backend). */
export function CarrierTripsView() {
  const { data, isLoading, isError, error } = useTrips();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const trips = data?.data ?? [];
  const columns = buildColumns(addisToday());

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <FilterableTable
        title="My trips"
        subtitle="Click a trip to see its loads, dispatch it, or update a load's status."
        rows={trips}
        columns={columns}
        getRowId={(t) => t.id}
        searchText={searchText}
        searchPlaceholder="Search trip, plate, city, load ref…"
        tabs={tabs}
        onRowClick={(t) => setSelectedId(t.id)}
        noun="trips"
        loading={isLoading}
        emptyMessage={trips.length === 0 ? "You haven't posted a trip yet — use Post a trip above" : undefined}
      />

      <CarrierTripDetail tripId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
