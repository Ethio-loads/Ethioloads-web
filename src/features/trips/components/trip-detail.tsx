"use client";

import { StatusBadge } from "@/components/data-display/status-badge";
import { DetailItem, FillBar, RouteLabel } from "@/components/data-display/table-cells";
import { Modal } from "@/components/feedback/modal";
import { formatDate, formatDateTime, formatETB, formatQ } from "@/lib/format";
import type { Trip } from "@/sample-data/operations";

type TripDetailProps = {
  trip: Trip | null;
  onClose: () => void;
};

export function TripDetail({ trip, onClose }: TripDetailProps) {
  const fees = trip?.allocations.reduce((sum, a) => sum + a.platformFee, 0) ?? 0;

  return (
    <Modal
      open={trip !== null}
      onClose={onClose}
      className="max-w-3xl"
      title={
        trip && (
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono">{trip.ref}</span>
            <StatusBadge status={trip.status} />
          </span>
        )
      }
      actions={
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Close
        </button>
      }
    >
      {trip && (
        <div className="flex flex-col gap-6">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <DetailItem label="Carrier">
              {trip.carrier.name}
              <span className="block text-xs text-base-content/50">{trip.carrier.code}</span>
            </DetailItem>
            <DetailItem label="Truck">
              <span className="font-mono">{trip.truckPlate}</span>
              <span className="block text-xs text-base-content/50">{trip.truckType}</span>
            </DetailItem>
            <DetailItem label="Lane">
              <RouteLabel
                origin={trip.lane.originCity}
                destination={trip.lane.destinationCity}
                note={trip.lane.corridor}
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
            <DetailItem label="Carrier rate">{formatETB(trip.ratePerQuintal)} / q</DetailItem>
            <DetailItem label="Capacity">
              <FillBar value={trip.allocatedQ} max={trip.capacityQ} label="Trip fill" />
            </DetailItem>
          </dl>

          <section>
            <h4 className="mb-2 text-sm font-medium">
              Allocations ({trip.allocations.length})
            </h4>
            {trip.allocations.length === 0 ? (
              <p className="text-sm text-base-content/50">
                No loads allocated yet. {formatQ(trip.capacityQ)} available.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-box border border-base-300">
                <table className="table table-sm [&_th]:font-medium [&_th]:text-base-content/50">
                  <thead>
                    <tr>
                      <th>Load</th>
                      <th>Broker</th>
                      <th className="text-right">Weight</th>
                      <th className="text-right">Cost share</th>
                      <th className="text-right">Platform fee</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trip.allocations.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <span className="font-mono text-xs">{a.load.ref}</span>
                          <span className="block text-xs text-base-content/50">{a.load.cargo}</span>
                        </td>
                        <td>{a.broker.name}</td>
                        <td className="text-right tabular-nums">{formatQ(a.allocatedQ)}</td>
                        <td className="text-right tabular-nums">{formatETB(a.costShare)}</td>
                        <td className="text-right tabular-nums">{formatETB(a.platformFee)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="text-base-content">
                      <th colSpan={2}>Total</th>
                      <th className="text-right tabular-nums">{formatQ(trip.allocatedQ)}</th>
                      <th className="text-right tabular-nums">{formatETB(trip.payoutAmount)}</th>
                      <th className="text-right tabular-nums">{formatETB(fees)}</th>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
            <p className="mt-2 text-xs text-base-content/50">
              Carrier payout = Σ cost share ({formatETB(trip.payoutAmount)}), created at dispatch.
              Each broker is charged its cost share plus the platform fee.
            </p>
          </section>
        </div>
      )}
    </Modal>
  );
}
