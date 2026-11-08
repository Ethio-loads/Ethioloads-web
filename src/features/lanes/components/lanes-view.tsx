"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Milestone, Plus } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { RouteLabel } from "@/components/data-display/table-cells";
import { Modal } from "@/components/feedback/modal";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Toggle } from "@/components/ui/toggle";
import { getErrorMessage } from "@/lib/api-client";
import { useLanes, useCreateLane } from "../hooks";
import type { Lane, CreateLaneInput } from "../types";

const tabs: TableTab<Lane>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "active", label: "Active", match: (l) => l.active },
  { value: "inactive", label: "Inactive", match: (l) => !l.active },
];

const searchText = (l: Lane) => [l.originCity, l.destinationCity];

export function LanesView() {
  const { toast } = useToast();
  const { data, isLoading, isError, error } = useLanes();
  const [adding, setAdding] = useState(false);

  const lanes = data?.data ?? [];

  // NOTE: `active` toggle is UI-only for now — Batch 2 does not add a
  // PATCH /lanes/:id endpoint. Toggling shows a toast; state persists only
  // until refresh. Batches 3+ wire this to the backend.
  const rows = useMemo(() => lanes, [lanes]);

  // const columns: Column<Lane>[] = [
  //   {
  //     key: "lane",
  //     header: "Lane",
  //     cell: (l) => (
  //       <div className="font-medium">
  //         <RouteLabel origin={l.originCity} destination={l.destinationCity} />
  //       </div>
  //     ),
  //     sortValue: (l) => l.originCity,
  //   },
  //   {
  //     key: "active",
  //     header: "Active",
  //     cell: (l) => (
  //       <Toggle
  //         aria-label={`${l.originCity} to ${l.destinationCity} active`}
  //         checked={l.active}
  //         onChange={() =>
  //           toast(
  //             "Lane status is managed by admins in the next release",
  //             "info",
  //           )
  //         }
  //       />
  //     ),
  //   },
  // ];

  const columns: Column<Lane>[] = [
    {
      key: "lane",
      header: "Lane",
      cell: (l) => (
        <div className="font-medium">
          <RouteLabel
            origin={l.originCity}
            destination={l.destinationCity}
            note={l.corridor ?? undefined}
          />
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
      key: "active",
      header: "Active",
      cell: (l) => (
        <Toggle
          aria-label={`${l.originCity} to ${l.destinationCity} active`}
          checked={l.active}
          onChange={() => toast("Lane status is managed by admins in the next release", "info")}
        />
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

      {isLoading ? (
        <div className="card bg-base-100 p-8 text-center text-sm text-base-content/60">
          Loading lanes…
        </div>
      ) : lanes.length === 0 ? (
        <div className="card bg-base-100 p-8 text-center text-sm text-base-content/60">
          No lanes yet — click <strong>New lane</strong> to add the first one.
        </div>
      ) : (
        <FilterableTable
          title="Lanes"
          subtitle="Loads and trips are matched by lane. Inactive lanes accept no new loads or trips."
          actions={
            <Button size="sm" className="btn-primary" onClick={() => setAdding(true)} disabled={isLoading}>
              <Plus className="size-4" aria-hidden />
              New lane
            </Button>
          }

          rows={rows}
          columns={columns}
          getRowId={(l) => l.id}
          searchText={searchText}
          searchPlaceholder="Search city…"
          tabs={tabs}
          noun="lanes"
          loading={isLoading}
          emptyAction={
            <Button size="sm" className="btn-primary" onClick={() => setAdding(true)}>
              <Plus className="size-4" aria-hidden />
              Add your first lane
            </Button>
          }
        />
      )}

      <NewLaneModal
        open={adding}
        existing={lanes}
        onClose={() => setAdding(false)}
      />
    </div>
  );
}

type NewLaneModalProps = {
  open: boolean;
  existing: Lane[];
  onClose: () => void;
};

function NewLaneModal({ open, existing, onClose }: NewLaneModalProps) {
  const { toast } = useToast();
  const createLane = useCreateLane();
  const [clientError, setClientError] = useState<string>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientError(undefined);
    const form = event.currentTarget;
    const data = new FormData(form);
    const originCity = String(data.get("origin") ?? "").trim();
    const destinationCity = String(data.get("destination") ?? "").trim();
    const distanceRaw = String(data.get("distance") ?? "").trim();
    const distance = distanceRaw ? Number(distanceRaw) : null;
    const corridorRaw = String(data.get("corridor") ?? "").trim();
    const corridor = corridorRaw || null;

    if (!originCity || !destinationCity) {
      setClientError("Both cities are required");
      return;
    }
    if (originCity.toLowerCase() === destinationCity.toLowerCase()) {
      setClientError("Origin and destination must differ");
      return;
    }
    if (
      existing.some(
        (l) =>
          l.originCity.toLowerCase() === originCity.toLowerCase() &&
          l.destinationCity.toLowerCase() === destinationCity.toLowerCase(),
      )
    ) {
      setClientError("This lane already exists");
      return;
    }

    const input: CreateLaneInput = {
      originCity,
      destinationCity,
      distanceKm: distanceRaw ? Number(distanceRaw) : undefined,
      corridor: corridorRaw || null,
      active: true,
    };
    createLane.mutate(input, {
      onSuccess: (lane) => {
        toast(`Lane ${lane.originCity} → ${lane.destinationCity} added`, "success");
        form.reset();
        onClose();
      },
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          <Milestone className="size-5" aria-hidden />
          New lane
        </span>
      }
    >
      <form id="new-lane" onSubmit={submit} className="grid gap-x-4 sm:grid-cols-2">
        <FormField
          id="lane-origin"
          name="origin"
          label="Origin city"
          required
          placeholder="e.g. Djibouti Port"
        />
        <FormField
          id="lane-destination"
          name="destination"
          label="Destination city"
          required
          placeholder="e.g. Addis Ababa"
        />

        <FormField
          id="lane-distance"
          name="distance"
          label="Distance (km)"
          type="number"
          min={1}
          placeholder="e.g. 910"
        />
        <FormField
          id="lane-corridor"
          name="corridor"
          label="Corridor / route"
          placeholder="e.g. A1 via Galafi"
        />

        {(clientError || createLane.isError) && (
          <p role="alert" className="text-sm text-error sm:col-span-2">
            {clientError ?? getErrorMessage(createLane.error)}
          </p>
        )}

        <div className="modal-action sm:col-span-2">
          <Button variant="ghost" onClick={onClose} disabled={createLane.isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={createLane.isPending}>
            {createLane.isPending ? "Adding…" : "Add lane"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}