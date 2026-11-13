"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/data-display/status-badge";
import { DetailItem, FillBar, RouteLabel } from "@/components/data-display/table-cells";
import { Modal } from "@/components/feedback/modal";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/features/auth/session";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatDateTime, formatETB, formatQ } from "@/lib/format";
import { useTrip } from "../hooks";
import type { Trip } from "../types";
import { DispatchDialog } from "./dispatch-dialog";

type TripDetailProps = {
  tripId: string | null;
  onClose: () => void;
};

const money = (value: string | null | undefined) => (value ? formatETB(Number(value)) : "—");

// Mirrors the backend only to decide whether to show the button; the backend
// re-checks (staff or the trip's carrier; a carrier only ever sees own trips).
const DISPATCH_ROLES = new Set(["admin", "agent", "dispatcher", "carrier"]);
const DISPATCHABLE = new Set(["open", "filling", "full"]);

export function TripDetail({ tripId, onClose }: TripDetailProps) {
  const { data: trip, isLoading, isError, error } = useTrip(tripId);
  const user = useCurrentUser();
  const [dispatching, setDispatching] = useState<Trip | null>(null);

  const canDispatch =
    !!trip && !!user && DISPATCH_ROLES.has(user.role) && DISPATCHABLE.has(trip.status);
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
                Add at least one load before dispatching
              </span>
            )}
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
            {canDispatch && (
              <Button onClick={() => setDispatching(trip)} disabled={empty}>
                Dispatch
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
        {trip && <TripDetailBody trip={trip} />}
      </Modal>

      {/* Sibling of the Modal, not inside it: a nested <dialog> closing would close both. */}
      <DispatchDialog trip={dispatching} onClose={() => setDispatching(null)} />
    </>
  );
}

function TripDetailBody({ trip }: { trip: Trip }) {
  // The backend leaves out what this role may not see; show only what came back.
  const showBroker = trip.allocations.some((a) => a.broker);
  const showFee = trip.allocations.some((a) => a.platformFee !== undefined);
  const used = Number(trip.capacity.used);
  const total = Number(trip.capacity.total);
  const totalCostShare = trip.allocations.reduce((n, a) => n + Number(a.costShare ?? 0), 0);
  const totalFees = trip.allocations.reduce((n, a) => n + Number(a.platformFee ?? 0), 0);
  const allocatedQ = trip.allocations.reduce((n, a) => n + Number(a.allocatedQuintal), 0);
  // A broker sees only their own allocations, so their rows need not sum to "used".
  const partialView = allocatedQ !== used;

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {trip.carrier && (
          <DetailItem label="Carrier">
            {trip.carrier.name}
            <span className="block text-xs text-base-content/50">{trip.carrier.phone}</span>
          </DetailItem>
        )}
        <DetailItem label="Truck">
          {trip.truckPlate ? (
            <>
              <span className="font-mono">{trip.truckPlate}</span>
              {trip.truckType && (
                <span className="block text-xs text-base-content/50">{trip.truckType}</span>
              )}
            </>
          ) : (
            (trip.truckType ?? "—")
          )}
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
        <DetailItem label="Carrier rate">{money(trip.ratePerQuintal)} / q</DetailItem>
        <DetailItem label="Capacity">
          <FillBar value={used} max={total} label="Trip fill" />
          <span className="mt-1 block text-xs text-base-content/50">
            {formatQ(Number(trip.capacity.remaining))} left
          </span>
        </DetailItem>
        {trip.payout && (
          <DetailItem label="Carrier payout">
            <span className="flex flex-wrap items-center gap-2">
              {money(trip.payout.amount)}
              <StatusBadge status={trip.payout.status} />
            </span>
            {Number(trip.payout.paidAmount) > 0 && (
              <span className="block text-xs text-base-content/50">
                {money(trip.payout.paidAmount)} paid
                {trip.payout.paidAt && ` · ${formatDate(trip.payout.paidAt)}`}
              </span>
            )}
          </DetailItem>
        )}
      </dl>

      <section>
        <h4 className="mb-2 text-sm font-medium">
          {partialView ? "Your allocations" : "Allocations"} ({trip.allocations.length})
        </h4>
        {trip.allocations.length === 0 ? (
          <p className="text-sm text-base-content/50">
            {partialView
              ? `None of your loads are on this trip. ${formatQ(Number(trip.capacity.remaining))} available.`
              : `No loads allocated yet. ${formatQ(Number(trip.capacity.remaining))} available.`}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-box border border-base-300">
            <table className="table table-sm [&_th]:font-medium [&_th]:text-base-content/50">
              <thead>
                <tr>
                  <th>Load</th>
                  {showBroker && <th>Broker</th>}
                  <th className="text-right">Weight</th>
                  <th className="text-right">Cost share</th>
                  {showFee && <th className="text-right">Platform fee</th>}
                </tr>
              </thead>
              <tbody>
                {trip.allocations.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <span className="font-mono text-xs">{a.load.referenceNo}</span>
                      <span className="block text-xs text-base-content/50">
                        {a.load.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    {showBroker && <td>{a.broker?.name ?? "—"}</td>}
                    <td className="text-right tabular-nums">{formatQ(Number(a.allocatedQuintal))}</td>
                    <td className="text-right tabular-nums">{money(a.costShare)}</td>
                    {showFee && <td className="text-right tabular-nums">{money(a.platformFee)}</td>}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="text-base-content">
                  <th colSpan={showBroker ? 2 : 1}>Total</th>
                  <th className="text-right tabular-nums">{formatQ(allocatedQ)}</th>
                  <th className="text-right tabular-nums">{formatETB(totalCostShare)}</th>
                  {showFee && <th className="text-right tabular-nums">{formatETB(totalFees)}</th>}
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        {trip.costShareTotal !== undefined ? (
          <p className="mt-2 text-xs text-base-content/50">
            {trip.payout
              ? `Carrier payout of ${money(trip.payout.amount)} created at dispatch; settlement records payments against it.`
              : `Carrier payout = Σ cost share (${money(trip.costShareTotal)}), created at dispatch.`}
            {showFee && " Each broker is charged its cost share plus the platform fee."}
          </p>
        ) : (
          <p className="mt-2 text-xs text-base-content/50">
            Other brokers&apos; loads count towards the capacity used but are not shown.
          </p>
        )}
      </section>
    </div>
  );
}
