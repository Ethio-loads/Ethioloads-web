"use client";

import { useState } from "react";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { LoadDetail } from "@/features/loads/components/load-detail";
import { useLoads } from "@/features/loads/hooks";
import type { Load } from "@/features/loads/types";
import { getErrorMessage } from "@/lib/api-client";
import { CLOSED, DELIVERED, ON_THE_ROAD, departurePassed, needsTrip } from "../negotiation";
import {
  cargoColumn,
  laneColumn,
  loadSearchText,
  refColumn,
  sellRateColumn,
  statusColumn,
  tripColumn,
} from "./columns";

const tabs: TableTab<Load>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "needs_trip", label: "Needs a trip", match: needsTrip, tone: "warning" },
  { value: "allocated", label: "On a trip", match: (l) => l.status === "allocated" },
  { value: "moving", label: "On the road", match: (l) => ON_THE_ROAD.includes(l.status) },
  { value: "delivered", label: "Delivered", match: (l) => DELIVERED.includes(l.status) },
  { value: "closed", label: "Cancelled", match: (l) => CLOSED.includes(l.status) },
];

const columns = [refColumn, laneColumn, cargoColumn, sellRateColumn, tripColumn, statusColumn];

/** Loads the broker won (GET /loads, the broker's own). */
export function MyLoadsView() {
  const { data, isLoading, isError, error } = useLoads("mine");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const loads = data?.data ?? [];
  const pullable = loads.filter(departurePassed).length;

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <FilterableTable
        title="My loads"
        subtitle={
          pullable > 0
            ? `${pullable} on a trip past its departure date — you can pull ${pullable === 1 ? "it" : "them"} off`
            : "Loads you won. Click one to put it on a trip or follow its status."
        }
        rows={loads}
        columns={columns}
        getRowId={(l) => l.id}
        searchText={loadSearchText}
        searchPlaceholder="Search ref, city, cargo, truck…"
        tabs={tabs}
        onRowClick={(l) => setSelectedId(l.id)}
        noun="loads"
        loading={isLoading}
        emptyMessage={loads.length === 0 ? "You haven't won any loads yet" : undefined}
      />

      <LoadDetail loadId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
