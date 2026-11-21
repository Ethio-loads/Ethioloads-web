import type { Column } from "@/components/data-display/data-table";
import { StatusBadge } from "@/components/data-display/status-badge";
import { RouteLabel, TwoLine } from "@/components/data-display/table-cells";
import type { Load } from "@/features/loads/types";
import { formatDate, formatETB, formatQ } from "@/lib/format";

// Columns the broker portal tables share. Market-view rows only carry ref,
// lane, cargo, weight, status and createdAt, so only these use them.

export const refColumn: Column<Load> = {
  key: "ref",
  header: "Load",
  cell: (l) => (
    <TwoLine primary={<span className="font-mono text-xs">{l.referenceNo}</span>} secondary={formatDate(l.createdAt)} />
  ),
  sortValue: (l) => l.referenceNo,
};

export const laneColumn: Column<Load> = {
  key: "lane",
  header: "Lane",
  cell: (l) => <RouteLabel origin={l.lane.originCity} destination={l.lane.destinationCity} />,
  sortValue: (l) => `${l.lane.originCity} ${l.lane.destinationCity}`,
};

export const cargoColumn: Column<Load> = {
  key: "cargo",
  header: "Cargo",
  cell: (l) => (
    <div>
      <p>{l.cargoDescription}</p>
      <span className="badge badge-ghost badge-sm mt-1">{formatQ(Number(l.weightQuintal))}</span>
    </div>
  ),
  sortValue: (l) => Number(l.weightQuintal),
};

export const statusColumn: Column<Load> = {
  key: "status",
  header: "Status",
  cell: (l) => <StatusBadge status={l.status} />,
  sortValue: (l) => l.status,
};

/** Full broker view only (loads the broker won). */
export const sellRateColumn: Column<Load> = {
  key: "sellRate",
  header: "Sell rate",
  className: "text-right tabular-nums",
  cell: (l) => (l.sellRate ? formatETB(Number(l.sellRate)) : "—"),
  sortValue: (l) => (l.sellRate ? Number(l.sellRate) : null),
};

/** Full broker view only: the truck and departure, never the carrier. */
export const tripColumn: Column<Load> = {
  key: "trip",
  header: "Trip",
  cell: (l) =>
    l.trip ? (
      <TwoLine
        primary={<span className="font-mono text-xs font-medium text-primary">{l.trip.truckPlate ?? "—"}</span>}
        secondary={`Departs ${formatDate(l.trip.departureDate)}`}
      />
    ) : (
      <span className="text-xs text-base-content/50">Not on a trip</span>
    ),
  sortValue: (l) => l.trip?.departureDate,
};

export const loadSearchText = (l: Load) => [
  l.referenceNo,
  l.lane.originCity,
  l.lane.destinationCity,
  l.cargoDescription,
  l.trip?.truckPlate,
];
