"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Milestone, Plus } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { FillBar, RouteLabel } from "@/components/data-display/table-cells";
import { Modal } from "@/components/feedback/modal";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Toggle } from "@/components/ui/toggle";
import { formatETB } from "@/lib/format";
import { lanes as sampleLanes, loads, trips, type Lane } from "@/sample-data/operations";

type LaneRow = Lane & {
  openLoads: number;
  loadingTrips: number;
  allocatedQ: number;
  capacityQ: number;
  avgCarrierRate: number | null;
  brokers: number;
};

const OPEN_LOAD = ["posted", "quoted", "booked"];
const LOADING_TRIP = ["open", "filling", "full"];

function withStats(lane: Lane): LaneRow {
  const laneLoads = loads.filter((l) => l.lane.id === lane.id);
  const laneTrips = trips.filter((t) => t.lane.id === lane.id);
  const loading = laneTrips.filter((t) => LOADING_TRIP.includes(t.status));
  const rated = laneTrips.filter((t) => t.status !== "cancelled");
  return {
    ...lane,
    openLoads: laneLoads.filter((l) => OPEN_LOAD.includes(l.status)).length,
    loadingTrips: loading.length,
    allocatedQ: loading.reduce((n, t) => n + t.allocatedQ, 0),
    capacityQ: loading.reduce((n, t) => n + t.capacityQ, 0),
    avgCarrierRate: rated.length
      ? Math.round(rated.reduce((n, t) => n + t.ratePerQuintal, 0) / rated.length)
      : null,
    brokers: new Set(laneLoads.flatMap((l) => l.quotes.map((q) => q.broker.code))).size,
  };
}

const tabs: TableTab<LaneRow>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "active", label: "Active", match: (l) => l.active },
  { value: "inactive", label: "Inactive", match: (l) => !l.active },
];

const searchText = (l: LaneRow) => [l.originCity, l.destinationCity, l.corridor];

export function LanesView() {
  const { toast } = useToast();
  const [lanes, setLanes] = useState(sampleLanes);
  const [adding, setAdding] = useState(false);
  const rows = useMemo(() => lanes.map(withStats), [lanes]);

  function setActive(id: string, active: boolean) {
    const lane = lanes.find((l) => l.id === id)!;
    setLanes((current) => current.map((l) => (l.id === id ? { ...l, active } : l)));
    toast(
      `${lane.originCity} → ${lane.destinationCity} ${active ? "activated" : "deactivated"}`,
      active ? "success" : "info",
    );
  }

  const columns: Column<LaneRow>[] = [
    {
      key: "lane",
      header: "Lane",
      cell: (l) => (
        <div className="font-medium">
          <RouteLabel origin={l.originCity} destination={l.destinationCity} note={l.corridor} />
        </div>
      ),
      sortValue: (l) => l.originCity,
    },
    {
      key: "distance",
      header: "Distance",
      className: "tabular-nums",
      cell: (l) => `${l.distanceKm} km`,
      sortValue: (l) => l.distanceKm,
    },
    {
      key: "openLoads",
      header: "Open loads",
      className: "tabular-nums",
      cell: (l) => l.openLoads || "—",
      sortValue: (l) => l.openLoads,
    },
    {
      key: "brokers",
      header: "Brokers quoting",
      className: "tabular-nums",
      cell: (l) => l.brokers || "—",
      sortValue: (l) => l.brokers,
    },
    {
      key: "capacity",
      header: "Loading trips",
      cell: (l) =>
        l.loadingTrips ? (
          <div>
            <FillBar value={l.allocatedQ} max={l.capacityQ} label="Lane fill" />
            <p className="mt-1 text-xs text-base-content/50">
              {l.loadingTrips} trip{l.loadingTrips === 1 ? "" : "s"}
            </p>
          </div>
        ) : (
          <span className="text-xs text-base-content/50">No trips loading</span>
        ),
      sortValue: (l) => l.capacityQ - l.allocatedQ,
    },
    {
      key: "rate",
      header: "Avg carrier rate",
      className: "text-right tabular-nums",
      cell: (l) => (l.avgCarrierRate ? `${formatETB(l.avgCarrierRate)} / q` : "—"),
      sortValue: (l) => l.avgCarrierRate,
    },
    {
      key: "active",
      header: "Active",
      cell: (l) => (
        <Toggle
          aria-label={`${l.originCity} to ${l.destinationCity} active`}
          checked={l.active}
          onChange={(e) => setActive(l.id, e.target.checked)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <FilterableTable
        title="Lanes"
        subtitle="Loads and trips are matched by lane. Inactive lanes accept no new loads or trips."
        actions={
          <Button size="sm" onClick={() => setAdding(true)}>
            <Plus className="size-4" aria-hidden />
            New lane
          </Button>
        }
        rows={rows}
        columns={columns}
        getRowId={(l) => l.id}
        searchText={searchText}
        searchPlaceholder="Search city or corridor…"
        tabs={tabs}
        noun="lanes"
      />

      <NewLaneModal
        open={adding}
        existing={lanes}
        onClose={() => setAdding(false)}
        onCreate={(lane) => {
          setLanes((current) => [...current, lane]);
          setAdding(false);
          toast(`Lane ${lane.originCity} → ${lane.destinationCity} added`, "success");
        }}
      />
    </div>
  );
}

type NewLaneModalProps = {
  open: boolean;
  existing: Lane[];
  onClose: () => void;
  onCreate: (lane: Lane) => void;
};

function NewLaneModal({ open, existing, onClose, onCreate }: NewLaneModalProps) {
  const [error, setError] = useState<string>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const originCity = String(data.get("origin")).trim();
    const destinationCity = String(data.get("destination")).trim();
    const distanceKm = Number(data.get("distance"));

    if (originCity.toLowerCase() === destinationCity.toLowerCase()) {
      setError("Origin and destination must differ");
      return;
    }
    // Mirrors the (origin_city, destination_city) unique constraint.
    if (
      existing.some(
        (l) =>
          l.originCity.toLowerCase() === originCity.toLowerCase() &&
          l.destinationCity.toLowerCase() === destinationCity.toLowerCase(),
      )
    ) {
      setError("This lane already exists");
      return;
    }

    setError(undefined);
    form.reset();
    onCreate({
      id: `L${Date.now()}`,
      originCity,
      destinationCity,
      distanceKm,
      corridor: String(data.get("corridor")).trim() || "—",
      active: true,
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
        <FormField id="lane-origin" name="origin" label="Origin city" required placeholder="e.g. Djibouti Port" />
        <FormField id="lane-destination" name="destination" label="Destination city" required placeholder="e.g. Addis Ababa" />
        <FormField id="lane-distance" name="distance" label="Distance (km)" type="number" min={1} required />
        <FormField id="lane-corridor" name="corridor" label="Corridor / route" placeholder="e.g. A1 via Galafi" />
        {error && <p className="text-sm text-error sm:col-span-2">{error}</p>}
        <div className="modal-action sm:col-span-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Add lane</Button>
        </div>
      </form>
    </Modal>
  );
}
