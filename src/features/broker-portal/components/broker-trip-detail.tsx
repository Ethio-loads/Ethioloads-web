"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/data-display/status-badge";
import { DetailItem, FillBar, RouteLabel } from "@/components/data-display/table-cells";
import { Modal } from "@/components/feedback/modal";
import { Button } from "@/components/ui/button";
import { inStatus } from "@/features/carrier-portal/trips";
import { CarrierQuotesPanel } from "@/features/carrier-quotes/components/carrier-quotes-panel";
import { useTrip } from "@/features/trips/hooks";
import type { Trip } from "@/features/trips/types";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatDateTime, formatETB, formatQ } from "@/lib/format";
import { MakeOfferModal } from "./make-offer-modal";

const isOpen = inStatus("open", "filling");

type BrokerTripDetailProps = {
  tripId: string | null;
  onClose: () => void;
};

/**
 * One truck as a broker sees it (GET /trips/:id, broker view): the carrier
 * (phone only once the broker has a deal on this trip), the truck, space
 * left, the broker's own loads on it and their offers to its carrier. From an
 * open trip the broker can make an offer for one of their booked loads.
 */
export function BrokerTripDetail({ tripId, onClose }: BrokerTripDetailProps) {
  const { data: trip, isLoading, isError, error } = useTrip(tripId);
  const [offering, setOffering] = useState<Trip | null>(null);

  const open = !!trip && isOpen(trip);
  const full = !!trip && Number(trip.capacity.remaining) <= 0;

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
            {trip && !open && (
              <span className="mr-auto self-center text-xs text-base-content/50">
                This trip no longer takes new loads
              </span>
            )}
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
            {open && (
              <Button onClick={() => setOffering(trip)} disabled={full}>
                Make offer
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
        {trip && <TripBody trip={trip} />}
      </Modal>

      {/* A sibling of the Modal, not inside it: a nested <dialog> closing would close both. */}
      <MakeOfferModal trip={offering} onClose={() => setOffering(null)} />
    </>
  );
}

function TripBody({ trip }: { trip: Trip }) {
  const used = Number(trip.capacity.used);
  const total = Number(trip.capacity.total);
  const phone = trip.carrier?.phone;

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <DetailItem label="Carrier">
          {trip.carrier?.name ?? "—"}
          {phone ? (
            <a className="link block text-xs" href={`tel:${phone}`}>
              {phone}
            </a>
          ) : (
            <span className="block text-xs italic text-base-content/50">Phone after a deal</span>
          )}
        </DetailItem>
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
        <DetailItem label="Posted rate">{formatETB(Number(trip.ratePerQuintal))} / q</DetailItem>
        <DetailItem label="Space">
          <FillBar value={used} max={total} label="Trip fill" />
          <span className="mt-1 block text-xs text-base-content/50">
            {formatQ(Number(trip.capacity.remaining))} free of {formatQ(total)}
          </span>
        </DetailItem>
      </dl>

      <section>
        <h4 className="mb-2 text-sm font-medium">Your loads on this truck ({trip.allocations.length})</h4>
        {trip.allocations.length === 0 ? (
          <p className="text-sm text-base-content/50">None yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {trip.allocations.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-box border border-base-300 p-3"
              >
                <div className="min-w-0">
                  <p className="font-mono text-sm">{a.load.referenceNo}</p>
                  <p className="text-xs text-base-content/50">
                    {formatQ(Number(a.allocatedQuintal))}
                    {a.costShare && ` · carrier cost ${formatETB(Number(a.costShare))}`}
                    {a.platformFee && ` · fee ${formatETB(Number(a.platformFee))}`}
                  </p>
                </div>
                <StatusBadge status={a.load.status} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Only the broker's own negotiations with this carrier (backend-scoped). */}
      <CarrierQuotesPanel
        params={{ tripId: trip.id }}
        title="Your offers on this truck"
        emptyMessage="No offers yet. Use Make offer to book space or propose a rate."
      />
    </div>
  );
}
