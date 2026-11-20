"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/data-display/status-badge";
import { FillBar } from "@/components/data-display/table-cells";
import { Modal } from "@/components/feedback/modal";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatETB, formatQ } from "@/lib/format";
import { useAllocateLoad, useOpenTripsOnLane } from "../hooks";
import { addisToday, dayOf } from "../schemas";
import type { Trip } from "../types";

/** The parts of a load this modal needs (kept local so trips doesn't import loads types). */
export type AllocatableLoad = {
  id: string;
  referenceNo: string;
  weightQuintal: string;
  lane: { id: string; originCity: string; destinationCity: string };
};

type AllocateLoadModalProps = {
  /** null = closed */
  load: AllocatableLoad | null;
  onClose: () => void;
};

/**
 * A5: put a booked load on an open trip on its lane. The whole load goes on
 * one truck. The backend decides everything that matters — capacity (with the
 * trip row locked), cost share, platform fee and the broker charge — so this
 * only helps pick a trip and shows the backend's answer.
 */
export function AllocateLoadModal({ load, onClose }: AllocateLoadModalProps) {
  const { toast } = useToast();
  const trips = useOpenTripsOnLane(load?.lane.id ?? null);
  const allocate = useAllocateLoad();
  const [tripId, setTripId] = useState<string | null>(null);

  const weight = Number(load?.weightQuintal ?? 0);
  const today = addisToday();
  const fits = (t: Trip) => Number(t.capacity.remaining) >= weight;

  function close() {
    setTripId(null);
    allocate.reset();
    onClose();
  }

  function submit() {
    if (!load || !tripId) return;
    allocate.mutate(
      { tripId, loadId: load.id },
      {
        onSuccess: (trip) => {
          const mine = trip.allocations.find((a) => a.load.id === load.id);
          toast(
            mine?.costShare
              ? `${load.referenceNo} is on trip #${trip.id} — cost share ${formatETB(Number(mine.costShare))}`
              : `${load.referenceNo} is on trip #${trip.id}`,
            "success",
          );
          close();
        },
      },
    );
  }

  const rows = trips.data ?? [];

  return (
    <Modal
      open={load !== null}
      onClose={close}
      className="max-w-2xl"
      title={load && `Put ${load.referenceNo} on a trip`}
      actions={
        <>
          <Button variant="ghost" onClick={close} disabled={allocate.isPending}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!tripId} loading={allocate.isPending}>
            Allocate
          </Button>
        </>
      }
    >
      {load && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-base-content/60">
            Open trips on {load.lane.originCity} → {load.lane.destinationCity}. The whole load (
            {formatQ(weight)}) goes on one truck; your cost share is the carrier rate × quintals,
            plus the platform fee.
          </p>

          {trips.isLoading && <p className="text-sm text-base-content/60">Loading trips…</p>}
          {trips.isError && (
            <p role="alert" className="alert alert-error alert-soft">
              {getErrorMessage(trips.error)}
            </p>
          )}
          {trips.isSuccess && rows.length === 0 && (
            <p className="rounded-box border border-dashed border-base-300 p-6 text-center text-sm text-base-content/60">
              No open trips on this lane yet.
            </p>
          )}

          {rows.length > 0 && (
            <ul className="flex flex-col gap-2" role="radiogroup" aria-label="Trips">
              {rows.map((t) => {
                const ok = fits(t);
                const used = Number(t.capacity.used);
                const total = Number(t.capacity.total);
                const departed = dayOf(t.departureDate) < today;
                return (
                  <li key={t.id}>
                    <label
                      className={`flex items-center gap-3 rounded-box border p-3 ${
                        tripId === t.id ? "border-primary bg-primary/5" : "border-base-300"
                      } ${ok ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}
                    >
                      <input
                        type="radio"
                        name="trip"
                        className="radio radio-sm radio-primary"
                        value={t.id}
                        checked={tripId === t.id}
                        disabled={!ok || allocate.isPending}
                        onChange={() => setTripId(t.id)}
                      />
                      <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_10rem] sm:items-center">
                        <div>
                          <p className="flex items-center gap-2 text-sm font-medium">
                            <span className="font-mono">#{t.id}</span>
                            <StatusBadge status={t.status} />
                          </p>
                          <p className="text-xs text-base-content/50">
                            Departs {formatDate(t.departureDate)}
                            {departed && <span className="text-warning"> · date passed</span>}
                            {(t.truckPlate || t.truckType) &&
                              ` · ${[t.truckPlate, t.truckType].filter(Boolean).join(" · ")}`}
                          </p>
                        </div>
                        <p className="text-sm tabular-nums sm:text-right">
                          {formatETB(Number(t.ratePerQuintal))} / q
                        </p>
                        <div>
                          {/* Capacity bar: what the truck would carry with this load on it. */}
                          <FillBar
                            value={ok ? used + weight : used}
                            max={total}
                            label={`Trip ${t.id} fill with this load`}
                          />
                          <p className={`mt-0.5 text-xs ${ok ? "text-base-content/50" : "text-error"}`}>
                            {ok
                              ? `${formatQ(Number(t.capacity.remaining) - weight)} left after`
                              : `Only ${formatQ(Number(t.capacity.remaining))} left`}
                          </p>
                        </div>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}

          {allocate.isError && (
            <p role="alert" className="alert alert-error alert-soft">
              {getErrorMessage(allocate.error)}
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
