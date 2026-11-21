"use client";

import { useState } from "react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { TwoLine } from "@/components/data-display/table-cells";
import { useToast } from "@/components/feedback/toast";
import { Badge, type BadgeColor } from "@/components/ui/badge";
import { LoadDetail } from "@/features/loads/components/load-detail";
import { getErrorMessage } from "@/lib/api-client";
import { formatDateTime, formatETB } from "@/lib/format";
import { useQuotedLoads } from "../hooks";
import { canOpenQuotedLoad, negotiationLabel, negotiationState } from "../negotiation";
import type { NegotiationState, QuotedLoad } from "../types";
import { cargoColumn, laneColumn, loadSearchText, refColumn, statusColumn } from "./columns";

const stateColor: Record<NegotiationState, BadgeColor> = {
  your_turn: "warning",
  waiting: "info",
  won: "success",
  lost: "error",
  closed: "neutral",
};

const inState =
  (...states: NegotiationState[]) =>
  (l: QuotedLoad) =>
    states.includes(negotiationState(l));

const tabs: TableTab<QuotedLoad>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "your_turn", label: "Your turn", match: inState("your_turn"), tone: "warning" },
  { value: "waiting", label: "Waiting for shipper", match: inState("waiting") },
  { value: "won", label: "Won", match: inState("won") },
  { value: "lost", label: "Lost / closed", match: inState("lost", "closed") },
];

const columns: Column<QuotedLoad>[] = [
  refColumn,
  laneColumn,
  cargoColumn,
  {
    key: "myQuote",
    header: "Latest offer",
    className: "tabular-nums",
    cell: (l) =>
      l.myQuote ? (
        <TwoLine
          primary={formatETB(Number(l.myQuote.amount))}
          secondary={`${l.myQuote.direction === "broker_to_shipper" ? "You offered" : "Shipper countered"} · ${formatDateTime(l.myQuote.createdAt)}`}
        />
      ) : (
        "—"
      ),
    sortValue: (l) => l.myQuote?.createdAt,
  },
  {
    key: "negotiation",
    header: "Negotiation",
    cell: (l) => {
      const state = negotiationState(l);
      return <Badge color={stateColor[state]}>{negotiationLabel[state]}</Badge>;
    },
    sortValue: (l) => negotiationState(l),
  },
  statusColumn,
];

/** Every load the broker has quoted on (GET /loads?scope=quoted). */
export function MyQuotesView() {
  const { data, isLoading, isError, error } = useQuotedLoads();
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const loads = data?.data ?? [];

  function open(load: QuotedLoad) {
    // The backend won't show a broker a load another broker won.
    if (!canOpenQuotedLoad(load)) {
      toast(`${load.referenceNo} is closed — it went to another broker or was cancelled`, "info");
      return;
    }
    setSelectedId(load.id);
  }

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <FilterableTable
        title="My quotes"
        subtitle="Your latest offer on every load you quoted. Click one to reply or follow it."
        rows={loads}
        columns={columns}
        getRowId={(l) => l.id}
        searchText={loadSearchText}
        searchPlaceholder="Search ref, city, cargo…"
        tabs={tabs}
        onRowClick={open}
        noun="loads"
        loading={isLoading}
        emptyMessage={loads.length === 0 ? "You haven't quoted on any load yet" : undefined}
      />

      <LoadDetail loadId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
