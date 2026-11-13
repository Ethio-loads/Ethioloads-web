"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { RouteLabel } from "@/components/data-display/table-cells";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { getErrorMessage } from "@/lib/api-client";
import { useLanes, useSetLaneActive } from "../hooks";
import type { Lane } from "../types";
import { LaneFormModal } from "./lane-form-modal";

const tabs: TableTab<Lane>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "active", label: "Active", match: (l) => l.active },
  { value: "inactive", label: "Inactive", match: (l) => !l.active },
];

const searchText = (l: Lane) => [l.originCity, l.destinationCity, l.corridor];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const laneName = (l: Lane) => `${l.originCity} → ${l.destinationCity}`;

export function LanesView() {
  const { toast } = useToast();
  const { data, isLoading, isError, error } = useLanes();
  const setActive = useSetLaneActive();
  // null = closed, "new" = create, a Lane = edit that lane
  const [form, setForm] = useState<Lane | "new" | null>(null);
  const [deactivating, setDeactivating] = useState<Lane | null>(null);

  const lanes = data?.data ?? [];

  function changeActive(lane: Lane, active: boolean) {
    setActive.mutate(
      { id: lane.id, active },
      {
        onSuccess: ({ stillRunning }) => {
          setDeactivating(null);
          if (active) {
            toast(`${laneName(lane)} is active again`, "success");
            return;
          }
          const running = stillRunning.openLoads + stillRunning.activeTrips;
          toast(
            running > 0
              ? `${laneName(lane)} deactivated. ${plural(stillRunning.openLoads, "open load")} and ` +
                  `${plural(stillRunning.activeTrips, "active trip")} carry on.`
              : `${laneName(lane)} deactivated`,
            "success",
          );
        },
        onError: (err) => {
          setDeactivating(null);
          toast(getErrorMessage(err), "error");
        },
      },
    );
  }

  const columns: Column<Lane>[] = [
    {
      key: "lane",
      header: "Lane",
      cell: (l) => (
        <div className="font-medium">
          <RouteLabel origin={l.originCity} destination={l.destinationCity} note={l.corridor ?? undefined} />
        </div>
      ),
      sortValue: (l) => l.originCity,
    },
    {
      key: "distance",
      header: "Distance",
      className: "tabular-nums",
      cell: (l) => (l.distanceKm != null ? `${l.distanceKm} km` : "—"),
      sortValue: (l) => l.distanceKm ?? 0,
    },
    {
      key: "usage",
      header: "Used by",
      cell: (l) =>
        l.loadCount + l.tripCount === 0 ? (
          <span className="text-xs text-base-content/50">Not used yet</span>
        ) : (
          <span className="text-sm">
            {plural(l.loadCount, "load")} · {plural(l.tripCount, "trip")}
          </span>
        ),
      sortValue: (l) => l.loadCount + l.tripCount,
    },
    {
      key: "active",
      header: "Active",
      cell: (l) => (
        <Toggle
          aria-label={`${laneName(l)} active`}
          checked={l.active}
          disabled={setActive.isPending}
          // Turning off asks first; turning back on is harmless.
          onChange={() => (l.active ? setDeactivating(l) : changeActive(l, true))}
        />
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (l) => (
        <Button size="sm" variant="ghost" onClick={() => setForm(l)} aria-label={`Edit ${laneName(l)}`}>
          <Pencil className="size-4" aria-hidden />
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <FilterableTable
        title="Lanes"
        subtitle="Loads and trips are matched by lane. Inactive lanes accept no new loads or trips; lanes are never deleted."
        actions={
          <Button size="sm" className="btn-primary" onClick={() => setForm("new")} disabled={isLoading}>
            <Plus className="size-4" aria-hidden />
            New lane
          </Button>
        }
        rows={lanes}
        columns={columns}
        getRowId={(l) => l.id}
        searchText={searchText}
        searchPlaceholder="Search city or corridor…"
        tabs={tabs}
        noun="lanes"
        loading={isLoading}
        emptyMessage={lanes.length === 0 ? "No lanes yet" : undefined}
        emptyAction={
          lanes.length === 0 && (
            <Button size="sm" className="btn-primary" onClick={() => setForm("new")}>
              <Plus className="size-4" aria-hidden />
              Add your first lane
            </Button>
          )
        }
      />

      <LaneFormModal
        open={form !== null}
        lane={form === "new" ? null : form}
        existing={lanes}
        onClose={() => setForm(null)}
      />

      <ConfirmDialog
        open={deactivating !== null}
        onClose={() => setDeactivating(null)}
        onConfirm={() => deactivating && changeActive(deactivating, false)}
        loading={setActive.isPending}
        danger
        confirmLabel="Deactivate"
        title={deactivating && `Deactivate ${laneName(deactivating)}?`}
        message={
          <div className="flex flex-col gap-2 text-sm">
            <p>No new loads or trips can be posted on this lane. You can turn it back on at any time.</p>
            {deactivating && deactivating.loadCount + deactivating.tripCount > 0 && (
              <p className="text-base-content/70">
                Loads and trips already on it are not affected. Its history ({plural(deactivating.loadCount, "load")},{" "}
                {plural(deactivating.tripCount, "trip")}) stays visible.
              </p>
            )}
          </div>
        }
      />
    </div>
  );
}
