"use client";

import { useState } from "react";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { Select } from "@/components/ui/select";
import { useLanes } from "@/features/lanes/hooks";
import { LoadDetail } from "@/features/loads/components/load-detail";
import { useLoads } from "@/features/loads/hooks";
import type { Load } from "@/features/loads/types";
import { getErrorMessage } from "@/lib/api-client";
import { cargoColumn, laneColumn, loadSearchText, refColumn, statusColumn } from "./columns";

const tabs: TableTab<Load>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "posted", label: "No quotes yet", match: (l) => l.status === "posted" },
  { value: "quoted", label: "Being quoted", match: (l) => l.status === "quoted" },
];

const columns = [refColumn, laneColumn, cargoColumn, statusColumn];

/** Loads open for quotes from every shipper (GET /loads?scope=market). */
export function MarketplaceView() {
  const { data, isLoading, isError, error } = useLoads("market");
  const lanes = useLanes();
  const [laneId, setLaneId] = useState("");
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
        title="Open loads"
        subtitle={
          data && data.total > loads.length
            ? `Showing the newest ${loads.length} of ${data.total} loads`
            : "Click a load to send your price"
        }
        rows={loads}
        columns={columns}
        getRowId={(l) => l.id}
        searchText={loadSearchText}
        searchPlaceholder="Search ref, city, cargo…"
        tabs={tabs}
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
        emptyMessage={loads.length === 0 ? "No loads open for quotes right now" : undefined}
      />

      <LoadDetail loadId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}
