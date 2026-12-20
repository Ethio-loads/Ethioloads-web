"use client";

import { useState } from "react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatusBadge } from "@/components/data-display/status-badge";
import { FillBar, RouteLabel, TwoLine } from "@/components/data-display/table-cells";
import { Select } from "@/components/ui/select";
import { inStatus, remaining, total, used } from "@/features/carrier-portal/trips";
import { useLanes } from "@/features/lanes/hooks";
import { useTrips } from "@/features/trips/hooks";
import { addisToday, dayOf } from "@/features/trips/schemas";
import type { Trip } from "@/features/trips/types";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatETB, formatQ } from "@/lib/format";
import { BrokerTripDetail } from "./broker-trip-detail";

const isOpen = inStatus("open", "filling");
/** The broker list only carries the caller's own allocations. */
const hasMyLoads = (t: Trip) => t.allocations.length > 0;

const tabs: TableTab<Trip>[] = [
  { value: "open", label: "Open", match: isOpen },
  { value: "mine", label: "With my loads", match: hasMyLoads },
  { value: "all", label: "All", match: () => true },
];

const columns: Column<Trip>[] = [
  {
    key: "carrier",
    header: "Carrier",
    cell: (t) => (
      <TwoLine
        primary={t.carrier?.name ?? "—"}
        secondary={
          t.carrier?.phone ? (
            <a className="link" href={`tel:${t.carrier.phone}`} onClick={(e) => e.stopPropagation()}>
              {t.carrier.phone}
            </a>
          ) : (
            <span className="italic">Phone after a deal</span>
          )
        }
      />
    ),
    sortValue: (t) => t.carrier?.name,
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
        {isOpen(t) && dayOf(t.departureDate) === addisToday() && (
          <p className="text-xs text-warning">Departs today</p>
        )}
      </div>
    ),
    sortValue: (t) => dayOf(t.departureDate),
  },
  {
    key: "space",
    header: "Space left",
    cell: (t) => (
      <div className="min-w-28">
        <FillBar value={used(t)} max={total(t)} label={`Trip ${t.id} fill`} />
        <p className="mt-1 text-xs text-base-content/60">{formatQ(remaining(t))} free</p>
      </div>
    ),
    sortValue: (t) => remaining(t),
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

const searchText = (t: Trip) => [
  `#${t.id}`,
  t.carrier?.name,
  t.carrier?.phone,
  t.truckPlate,
  t.truckType,
  t.lane.originCity,
  t.lane.destinationCity,
];

/**
 * Trucks a broker can put a load on (GET /trips, scoped by the backend to open
 * trips plus trips carrying their loads). The carrier's phone arrives only once
 * the broker has a deal on that trip; until then the row says so.
 */
export function OpenTripsView() {
  const { data, isLoading, isError, error } = useTrips();
  const lanes = useLanes();
  const [laneId, setLaneId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const trips = data?.data ?? [];

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <FilterableTable
        title="Trucks"
        subtitle="Click a truck to see it and make an offer. The carrier's phone shows once you have a deal."
        rows={trips}
        columns={columns}
        getRowId={(t) => t.id}
        searchText={searchText}
        searchPlaceholder="Search carrier, plate, city…"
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
        emptyMessage={trips.length === 0 ? "No open trips right now" : undefined}
      />

      <BrokerTripDetail tripId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
