"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/data-display/status-badge";
import { FillBar } from "@/components/data-display/table-cells";
import { Modal } from "@/components/feedback/modal";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentUser } from "@/features/auth/session";
import { rateError } from "@/features/carrier-quotes/components/carrier-quotes-panel";
import { useCreateCarrierQuote } from "@/features/carrier-quotes/hooks";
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
  /** The shipper's agreed price, when known: used to show the broker's margin */
  sellRate?: string | null;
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
 *
 * Staff allocate at the trip's posted rate. A broker names a rate per
 * quintal instead: at or above the posted rate the load goes straight on
 * (instant book, paid at the posted rate); below it, the offer goes to the
 * carrier, who can accept, counter or decline (see features/carrier-quotes).
 */
export function AllocateLoadModal({ load, onClose }: AllocateLoadModalProps) {
  const { toast } = useToast();
  const user = useCurrentUser();
  const isBroker = user?.role === "broker";
  const trips = useOpenTripsOnLane(load?.lane.id ?? null);
  const allocate = useAllocateLoad();
  const offer = useCreateCarrierQuote();
  const [tripId, setTripId] = useState<string | null>(null);
  const [rate, setRate] = useState("");

  const weight = Number(load?.weightQuintal ?? 0);
  const today = addisToday();
  const fits = (t: Trip) => Number(t.capacity.remaining) >= weight;
  const selected = trips.data?.find((t) => t.id === tripId) ?? null;
  const posted = selected ? Number(selected.ratePerQuintal) : null;
  const rateProblem = isBroker && selected ? rateError(rate) : null;
  const atPosted = posted !== null && !rateProblem && Number(rate) >= posted;
  // Instant book pays the posted rate, never more.
  const payRate = posted === null || rateProblem ? null : atPosted ? posted : Number(rate);
  const cost = payRate === null ? null : payRate * weight;
  const margin = cost !== null && load?.sellRate ? Number(load.sellRate) - cost : null;
  const pending = allocate.isPending || offer.isPending;
  const mutationError = allocate.error ?? offer.error;

  function pick(trip: Trip) {
    setTripId(trip.id);
    setRate(trip.ratePerQuintal);
  }

  function close() {
    setTripId(null);
    setRate("");
    allocate.reset();
    offer.reset();
    onClose();
  }

  function submit() {
    if (!load || !tripId) return;
    if (isBroker) {
      if (rateProblem) return;
      offer.mutate(
        { tripId, loadId: load.id, ratePerQuintal: rate.trim() },
        {
          onSuccess: (result) => {
            toast(
              result.instantBooked
                ? `${load.referenceNo} is on trip #${tripId} at the posted rate`
                : `Offer of ${formatETB(Number(rate))} / q sent to the carrier of trip #${tripId}`,
              "success",
            );
            close();
          },
        },
      );
      return;
    }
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
          <Button variant="ghost" onClick={close} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!tripId || !!rateProblem} loading={pending}>
            {!isBroker ? "Allocate" : atPosted ? "Book at posted rate" : "Send offer to carrier"}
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
            {isBroker &&
              " Pay the posted rate to book now, or offer less and the carrier can accept, counter or decline."}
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
                        disabled={!ok || pending}
                        onChange={() => pick(t)}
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
                            {(t.carrier || t.truckPlate || t.truckType) &&
                              ` · ${[t.carrier?.name, t.truckPlate, t.truckType].filter(Boolean).join(" · ")}`}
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

          {isBroker && selected && (
            <div className="flex flex-col gap-1 rounded-box border border-base-300 p-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs text-base-content/60">
                  Your rate for trip #{selected.id} (posted {formatETB(Number(selected.ratePerQuintal))} / q)
                </span>
                <Input
                  inputMode="decimal"
                  placeholder="ETB / q"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  invalid={rateProblem !== null}
                  disabled={pending}
                />
              </label>
              {rateProblem ? (
                <span className="text-xs text-error">{rateProblem}</span>
              ) : (
                <span className="text-xs text-base-content/60 tabular-nums">
                  {atPosted ? "Books now at the posted rate" : "Offer to the carrier"} · carrier cost{" "}
                  {formatETB(cost ?? 0)}
                  {margin !== null && (
                    <span className={margin < 0 ? "text-error" : ""}>
                      {" "}
                      · your margin {formatETB(margin)} before platform fee
                    </span>
                  )}
                </span>
              )}
            </div>
          )}

          {mutationError && (
            <p role="alert" className="alert alert-error alert-soft">
              {getErrorMessage(mutationError)}
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
