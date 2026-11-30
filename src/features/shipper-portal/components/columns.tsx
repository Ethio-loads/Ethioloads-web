import type { Column } from "@/components/data-display/data-table";
import { TwoLine } from "@/components/data-display/table-cells";
import type { Load } from "@/features/loads/types";
import { formatDate, formatETB } from "@/lib/format";

// Shipper-only columns. The shipper's load view (back-endApi loads/dto.ts)
// has the price and the winning broker, and only the trip's departure date
// and status: never the truck, the carrier or the carrier's pay.

export {
  cargoColumn,
  laneColumn,
  refColumn,
  statusColumn,
} from "@/features/broker-portal/components/columns";

export const priceColumn: Column<Load> = {
  key: "price",
  header: "Price",
  className: "text-right tabular-nums",
  cell: (l) => (l.sellRate ? formatETB(Number(l.sellRate)) : <span className="text-base-content/50">—</span>),
  sortValue: (l) => (l.sellRate ? Number(l.sellRate) : null),
};

export const brokerColumn: Column<Load> = {
  key: "broker",
  header: "Broker",
  cell: (l) =>
    l.broker ? (
      l.broker.name
    ) : (
      <span className="text-xs text-base-content/50">
        {(l.quoteCount ?? 0) > 0 ? `${l.quoteCount} quote${l.quoteCount === 1 ? "" : "s"}` : "Open for quotes"}
      </span>
    ),
  sortValue: (l) => l.broker?.name,
};

export const departureColumn: Column<Load> = {
  key: "departure",
  header: "Truck",
  cell: (l) =>
    l.trip ? (
      <TwoLine primary={formatDate(l.trip.departureDate)} secondary="Departure date" />
    ) : (
      <span className="text-xs text-base-content/50">{l.broker ? "Not on a truck yet" : "—"}</span>
    ),
  sortValue: (l) => l.trip?.departureDate,
};

export const loadSearchText = (l: Load) => [
  l.referenceNo,
  l.lane.originCity,
  l.lane.destinationCity,
  l.cargoDescription,
  l.broker?.name,
];
