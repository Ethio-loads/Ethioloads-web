"use client";

import { useState } from "react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { TwoLine } from "@/components/data-display/table-cells";
import { Badge, type BadgeColor } from "@/components/ui/badge";
import { LoadDetail } from "@/features/loads/components/load-detail";
import type { Load } from "@/features/loads/types";
import { getErrorMessage } from "@/lib/api-client";
import { formatETB } from "@/lib/format";
import { useShipperOffers } from "../hooks";
import { offerLabel, type OfferState, type OfferSummary } from "../offers";
import { cargoColumn, laneColumn, loadSearchText, refColumn } from "./columns";

const stateColor: Record<OfferState, BadgeColor> = {
  your_turn: "warning",
  waiting: "info",
  no_quotes: "neutral",
  closed: "neutral",
  loading: "neutral",
};

/** Reuse a load column on the offers table. */
const onLoad = (column: Column<Load>): Column<OfferSummary> => ({
  ...column,
  cell: column.cell && ((row) => column.cell!(row.load)),
  sortValue: column.sortValue && ((row) => column.sortValue!(row.load)),
});

const inState =
  (...states: OfferState[]) =>
  (row: OfferSummary) =>
    states.includes(row.state);

const tabs: TableTab<OfferSummary>[] = [
  { value: "all", label: "All open", match: () => true },
  { value: "your_turn", label: "Your turn", match: inState("your_turn"), tone: "warning" },
  { value: "waiting", label: "Waiting for brokers", match: inState("waiting") },
  { value: "none", label: "No quotes yet", match: inState("no_quotes", "closed") },
];

const columns: Column<OfferSummary>[] = [
  onLoad(refColumn),
  onLoad(laneColumn),
  onLoad(cargoColumn),
  {
    key: "best",
    header: "Best offer",
    className: "tabular-nums",
    cell: (row) =>
      row.best ? (
        <TwoLine
          primary={formatETB(Number(row.best.amount))}
          secondary={`${row.toAnswer.length} offer${row.toAnswer.length === 1 ? "" : "s"} to answer`}
        />
      ) : (
        <span className="text-base-content/50">—</span>
      ),
    sortValue: (row) => (row.best ? Number(row.best.amount) : null),
  },
  {
    key: "brokers",
    header: "Brokers",
    className: "tabular-nums",
    cell: (row) => row.chains.length,
    sortValue: (row) => row.chains.length,
  },
  {
    key: "state",
    header: "Negotiation",
    cell: (row) => <Badge color={stateColor[row.state]}>{offerLabel[row.state]}</Badge>,
    sortValue: (row) => row.state,
  },
];

/**
 * The shipper's loads still open for quotes, with where each negotiation
 * stands. Accepting and countering happen in the load detail.
 */
export function ShipperQuotesView() {
  const { loads, offers, quoteError } = useShipperOffers();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const error = loads.error ?? quoteError;

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <FilterableTable
        title="Open loads"
        subtitle="Click a load to compare offers, counter, or accept one. Accepting books the load."
        rows={offers}
        columns={columns}
        getRowId={(row) => row.load.id}
        searchText={(row) => loadSearchText(row.load)}
        searchPlaceholder="Search ref, city, cargo…"
        tabs={tabs}
        onRowClick={(row) => setSelectedId(row.load.id)}
        noun="loads"
        loading={loads.isLoading}
        emptyMessage={offers.length === 0 ? "No loads open for quotes — post one to get offers" : undefined}
      />

      <LoadDetail loadId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
