"use client";

import { useState } from "react";
import { Modal } from "@/components/feedback/modal";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { rateError } from "@/features/carrier-quotes/components/carrier-quotes-panel";
import { useCarrierQuotes, useCreateCarrierQuote } from "@/features/carrier-quotes/hooks";
import { useLoads } from "@/features/loads/hooks";
import type { Load } from "@/features/loads/types";
import type { Trip } from "@/features/trips/types";
import { getErrorMessage } from "@/lib/api-client";
import { formatETB, formatQ } from "@/lib/format";
import { needsTrip } from "../negotiation";

type MakeOfferModalProps = {
  /** null = closed */
  trip: Trip | null;
  onClose: () => void;
};

/**
 * The trip-first way into a carrier quote: from a truck, pick one of the
 * broker's booked loads on its lane and name a rate. Same rules as the
 * load-first AllocateLoadModal: at or above the posted rate it books now
 * (paid at the posted rate); below it, the offer goes to the carrier, who can
 * accept, counter or decline. The backend re-checks lane, capacity and
 * ownership on POST /trips/:id/carrier-quotes.
 */
export function MakeOfferModal({ trip, onClose }: MakeOfferModalProps) {
  const { toast } = useToast();
  const loads = useLoads("mine");
  // Loads that already have a live offer on this truck: one at a time per load.
  const openOffers = useCarrierQuotes({ tripId: trip?.id, status: "offered" }, trip !== null);
  const offer = useCreateCarrierQuote();
  const [loadId, setLoadId] = useState<string | null>(null);
  const [rate, setRate] = useState("");

  const waiting = (loads.data?.data ?? []).filter(needsTrip);
  const onLane = trip ? waiting.filter((l) => l.lane.id === trip.lane.id) : [];
  const otherLanes = waiting.length - onLane.length;
  const offered = new Set((openOffers.data ?? []).map((q) => q.loadId));
  const free = Number(trip?.capacity.remaining ?? 0);
  const blockedReason = (l: Load) =>
    offered.has(l.id)
      ? "Offer already open on this truck"
      : Number(l.weightQuintal) > free
        ? `Too heavy — only ${formatQ(free)} free`
        : null;

  const selected = onLane.find((l) => l.id === loadId) ?? null;
  const posted = trip ? Number(trip.ratePerQuintal) : 0;
  const rateProblem = selected ? rateError(rate) : null;
  const atPosted = !rateProblem && Number(rate) >= posted;
  // Instant book pays the posted rate, never more.
  const payRate = rateProblem ? null : atPosted ? posted : Number(rate);
  const cost = selected && payRate !== null ? payRate * Number(selected.weightQuintal) : null;
  const margin = cost !== null && selected?.sellRate ? Number(selected.sellRate) - cost : null;

  function pick(load: Load) {
    setLoadId(load.id);
    if (!rate) setRate(trip?.ratePerQuintal ?? "");
  }

  function close() {
    setLoadId(null);
    setRate("");
    offer.reset();
    onClose();
  }

  function submit() {
    if (!trip || !selected || rateProblem) return;
    offer.mutate(
      { tripId: trip.id, loadId: selected.id, ratePerQuintal: rate.trim() },
      {
        onSuccess: (result) => {
          toast(
            result.instantBooked
              ? `${selected.referenceNo} is on trip #${trip.id} at the posted rate`
              : `Offer of ${formatETB(Number(rate))} / q sent to ${trip.carrier?.name ?? "the carrier"}`,
            "success",
          );
          close();
        },
      },
    );
  }

  return (
    <Modal
      open={trip !== null}
      onClose={close}
      className="max-w-2xl"
      title={trip && `Make an offer on trip #${trip.id}`}
      actions={
        <>
          <Button variant="ghost" onClick={close} disabled={offer.isPending}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!selected || !!rateProblem} loading={offer.isPending}>
            {atPosted && selected ? "Book at posted rate" : "Send offer to carrier"}
          </Button>
        </>
      }
    >
      {trip && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-base-content/60">
            Choose one of your booked loads on {trip.lane.originCity} → {trip.lane.destinationCity}. Pay the posted
            rate ({formatETB(posted)} / q) to book now, or offer less and the carrier can accept, counter or
            decline. {formatQ(free)} free on this truck.
          </p>

          {loads.isLoading && <p className="text-sm text-base-content/60">Loading your loads…</p>}
          {loads.isError && (
            <p role="alert" className="alert alert-error alert-soft">
              {getErrorMessage(loads.error)}
            </p>
          )}
          {loads.isSuccess && onLane.length === 0 && (
            <p className="rounded-box border border-dashed border-base-300 p-6 text-center text-sm text-base-content/60">
              You have no booked loads on this lane waiting for a truck.
              {otherLanes > 0 && ` (${otherLanes} on other lanes.)`} Win a load in the Marketplace first.
            </p>
          )}

          {onLane.length > 0 && (
            <ul className="flex flex-col gap-2" role="radiogroup" aria-label="Your loads">
              {onLane.map((l) => {
                const blocked = blockedReason(l);
                return (
                  <li key={l.id}>
                    <label
                      className={`flex items-center gap-3 rounded-box border p-3 ${
                        loadId === l.id ? "border-primary bg-primary/5" : "border-base-300"
                      } ${blocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
                    >
                      <input
                        type="radio"
                        name="load"
                        className="radio radio-sm radio-primary"
                        value={l.id}
                        checked={loadId === l.id}
                        disabled={!!blocked || offer.isPending}
                        onChange={() => pick(l)}
                      />
                      <div className="flex flex-1 flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-sm font-medium">{l.referenceNo}</p>
                          <p className="truncate text-xs text-base-content/50">{l.cargoDescription}</p>
                        </div>
                        <div className="text-right text-sm tabular-nums">
                          <p>{formatQ(Number(l.weightQuintal))}</p>
                          {blocked ? (
                            <p className="text-xs text-error">{blocked}</p>
                          ) : (
                            l.sellRate && (
                              <p className="text-xs text-base-content/50">Sells at {formatETB(Number(l.sellRate))}</p>
                            )
                          )}
                        </div>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}

          {selected && (
            <div className="flex flex-col gap-1 rounded-box border border-base-300 p-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs text-base-content/60">
                  Your rate for {selected.referenceNo} (posted {formatETB(posted)} / q)
                </span>
                <Input
                  inputMode="decimal"
                  placeholder="ETB / q"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  invalid={rateProblem !== null}
                  disabled={offer.isPending}
                />
              </label>
              {rateProblem ? (
                <span className="text-xs text-error">{rateProblem}</span>
              ) : (
                <span className="text-xs tabular-nums text-base-content/60">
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

          {offer.error && (
            <p role="alert" className="alert alert-error alert-soft">
              {getErrorMessage(offer.error)}
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
