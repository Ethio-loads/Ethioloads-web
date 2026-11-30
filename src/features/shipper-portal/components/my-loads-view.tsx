"use client";

import { useState } from "react";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { LoadDetail } from "@/features/loads/components/load-detail";
import { useLoads } from "@/features/loads/hooks";
import type { Load } from "@/features/loads/types";
import { getErrorMessage } from "@/lib/api-client";
import { BOOKED, CLOSED, DELIVERED, ON_THE_ROAD, isOpenForQuotes } from "../offers";
import {
  brokerColumn,
  cargoColumn,
  departureColumn,
  laneColumn,
  loadSearchText,
  priceColumn,
  refColumn,
  statusColumn,
} from "./columns";

const tabs: TableTab<Load>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "open", label: "Open for quotes", match: isOpenForQuotes },
  { value: "booked", label: "Booked", match: (l) => BOOKED.includes(l.status) },
  { value: "moving", label: "On the road", match: (l) => ON_THE_ROAD.includes(l.status) },
  { value: "delivered", label: "Delivered", match: (l) => DELIVERED.includes(l.status) },
  { value: "closed", label: "Cancelled", match: (l) => CLOSED.includes(l.status) },
];

const columns = [refColumn, laneColumn, cargoColumn, brokerColumn, priceColumn, departureColumn, statusColumn];

/** Every load the shipper posted (GET /loads, scoped to them by the backend). */
export function ShipperLoadsView() {
  const { data, isLoading, isError, error } = useLoads("mine");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const loads = data?.data ?? [];

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <FilterableTable
        title="My loads"
        subtitle="Click a load to see its quotes, follow its status or cancel it."
        rows={loads}
        columns={columns}
        getRowId={(l) => l.id}
        searchText={loadSearchText}
        searchPlaceholder="Search ref, city, cargo, broker…"
        tabs={tabs}
        onRowClick={(l) => setSelectedId(l.id)}
        noun="loads"
        loading={isLoading}
        emptyMessage={loads.length === 0 ? "You haven't posted a load yet — use Post a load above" : undefined}
      />

      <LoadDetail loadId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
