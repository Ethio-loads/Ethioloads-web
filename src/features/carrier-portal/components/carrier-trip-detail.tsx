"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/data-display/status-badge";
import { DetailItem, FillBar, RouteLabel } from "@/components/data-display/table-cells";
import { Modal } from "@/components/feedback/modal";
import { Button } from "@/components/ui/button";
import { UpdateStatusModal, type StatusTarget } from "@/features/loads/components/update-status-modal";
import { DispatchDialog } from "@/features/trips/components/dispatch-dialog";
import { CarrierQuotesPanel } from "@/features/carrier-quotes/components/carrier-quotes-panel";
import { useTrip } from "@/features/trips/hooks";
import type { Trip } from "@/features/trips/types";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatDateTime, formatETB, formatQ } from "@/lib/format";
import { isLoadingTrip, nextMovementStatuses } from "../trips";

type CarrierTripDetailProps = {
  tripId: string | null;
  onClose: () => void;
};

/**
 * A carrier's own trip (GET /trips/:id, carrier view): the truck, the loads
 * on it, dispatch, and per-load movement updates (picked up → in transit →
 * delivered → POD received). No money beyond the carrier's own rate: payouts
 * are out of the carrier portal for now.
 */
export function CarrierTripDetail({ tripId, onClose }: CarrierTripDetailProps) {
  const { data: trip, isLoading, isError, error } = useTrip(tripId);
  const [dispatching, setDispatching] = useState<Trip | null>(null);
  const [updating, setUpdating] = useState<StatusTarget | null>(null);

  const canDispatch = !!trip && isLoadingTrip(trip);
  const empty = !!trip && trip.allocations.length === 0;

  return (
    <>
      <Modal
        open={tripId !== null}
        onClose={onClose}
        className="max-w-3xl"
        title={
          trip && (
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-mono">Trip #{trip.id}</span>
              <StatusBadge status={trip.status} />
            </span>
          )
        }
        actions={
          <>
            {canDispatch && empty && (
              <span className="mr-auto self-center text-xs text-base-content/50">
                No loads on this trip yet
              </span>
            )}
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
            {canDispatch && (
              <Button onClick={() => setDispatching(trip)} disabled={empty}>
                Dispatch — truck has left
              </Button>
            )}
          </>
        }
      >
        {isLoading && <p className="text-sm text-base-content/60">Loading trip…</p>}
        {isError && (
          <p role="alert" className="alert alert-error alert-soft">
            {getErrorMessage(error)}
          </p>
        )}
        {trip && <TripBody trip={trip} onUpdate={setUpdating} />}
      </Modal>

      {/* Siblings of the Modal, not inside it: a nested <dialog> closing would close both. */}
      <DispatchDialog trip={dispatching} onClose={() => setDispatching(null)} showPayout={false} />
      <UpdateStatusModal load={updating} onClose={() => setUpdating(null)} />
    </>
  );
}

function TripBody({ trip, onUpdate }: { trip: Trip; onUpdate: (target: StatusTarget) => void }) {
  const used = Number(trip.capacity.used);
  const total = Number(trip.capacity.total);
  const loading = isLoadingTrip(trip);

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <DetailItem label="Truck">
          <span className="font-mono">{trip.truckPlate ?? "—"}</span>
          {trip.truckType && <span className="block text-xs text-base-content/50">{trip.truckType}</span>}
        </DetailItem>
        <DetailItem label="Lane">
          <RouteLabel
            origin={trip.lane.originCity}
            destination={trip.lane.destinationCity}
            note={trip.lane.corridor ?? undefined}
          />
        </DetailItem>
        <DetailItem label="Departure">
          {formatDate(trip.departureDate)}
          {trip.dispatchedAt && (
            <span className="block text-xs text-base-content/50">
              Dispatched {formatDateTime(trip.dispatchedAt)}
            </span>
          )}
        </DetailItem>
        <DetailItem label="Your rate">{formatETB(Number(trip.ratePerQuintal))} / q</DetailItem>
        <DetailItem label="Capacity">
          <FillBar value={used} max={total} label="Trip fill" />
          <span className="mt-1 block text-xs text-base-content/50">
            {formatQ(Number(trip.capacity.remaining))} left
          </span>
        </DetailItem>
      </dl>

      {/* Broker offers for space on this truck: accept, counter or decline. */}
      <CarrierQuotesPanel
        params={{ tripId: trip.id }}
        title="Offers from brokers"
        emptyMessage={
          loading
            ? `No offers yet. Brokers can book at your rate (${formatETB(Number(trip.ratePerQuintal))} / q) or offer you a price.`
            : undefined
        }
      />

      <section>
        <h4 className="mb-2 text-sm font-medium">Loads on this truck ({trip.allocations.length})</h4>
        {trip.allocations.length === 0 ? (
          <p className="text-sm text-base-content/50">
            No loads yet. Brokers put loads on open trips on this lane;{" "}
            {formatQ(Number(trip.capacity.remaining))} available.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {trip.allocations.map((a) => {
              const next = nextMovementStatuses(a.load.status);
              return (
                <li
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-box border border-base-300 p-3"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-sm">{a.load.referenceNo}</p>
                    <p className="text-xs text-base-content/50">{formatQ(Number(a.allocatedQuintal))}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={a.load.status} />
                    {next.length > 0 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          onUpdate({
                            id: a.load.id,
                            referenceNo: a.load.referenceNo,
                            status: a.load.status as StatusTarget["status"],
                            nextStatuses: next,
                          })
                        }
                      >
                        Update
                      </Button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-2 text-xs text-base-content/50">
          {loading
            ? "When the truck leaves, dispatch the trip: it closes for new loads and every load moves to dispatched."
            : "Update each load as it moves. The trip goes in transit at the first pickup and completes when every load is delivered."}
        </p>
      </section>
    </div>
  );
}
