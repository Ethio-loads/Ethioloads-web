"use client";

import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { useToast } from "@/components/feedback/toast";
import { getErrorMessage } from "@/lib/api-client";
import { formatETB, formatQ } from "@/lib/format";
import { useDispatchTrip } from "../hooks";
import type { Trip } from "../types";

type DispatchDialogProps = {
  /** null = closed */
  trip: Trip | null;
  onClose: () => void;
  /** false: leave out the carrier payout figures (carrier portal, for now) */
  showPayout?: boolean;
};

/**
 * A6: confirm the truck has left. The backend creates the carrier payout
 * (Σ cost share), freezes the trip and moves its loads to dispatched; the
 * figures shown here are the trip's current ones, and the toast reports the
 * payout the backend actually created.
 */
export function DispatchDialog({ trip, onClose, showPayout = true }: DispatchDialogProps) {
  const { toast } = useToast();
  const dispatch = useDispatchTrip();

  function close() {
    dispatch.reset();
    onClose();
  }

  function confirm() {
    if (!trip) return;
    dispatch.mutate(trip.id, {
      onSuccess: (updated) => {
        toast(
          showPayout && updated.payout
            ? `Trip #${updated.id} dispatched — carrier payout ${formatETB(Number(updated.payout.amount))}`
            : `Trip #${updated.id} dispatched`,
          "success",
        );
        close();
      },
    });
  }

  const loads = trip?.allocations.length ?? 0;

  return (
    <ConfirmDialog
      open={trip !== null}
      onClose={close}
      onConfirm={confirm}
      loading={dispatch.isPending}
      title={trip && `Dispatch trip #${trip.id}?`}
      confirmLabel="Dispatch"
      message={
        trip && (
          <div className="flex flex-col gap-3 text-sm">
            <p>
              The truck leaves with {loads} load{loads === 1 ? "" : "s"} (
              {formatQ(Number(trip.capacity.used))} of {formatQ(Number(trip.capacity.total))}).
            </p>
            <ul className="list-inside list-disc text-base-content/70">
              {showPayout && trip.costShareTotal !== undefined && (
                <li>
                  A carrier payout of <strong>{formatETB(Number(trip.costShareTotal))}</strong> is
                  created for settlement.
                </li>
              )}
              <li>The trip is frozen: no more loads can be added or pulled off.</li>
              <li>Every load on it moves to dispatched.</li>
            </ul>
            {dispatch.isError && (
              <p role="alert" className="alert alert-error alert-soft">
                {getErrorMessage(dispatch.error)}
              </p>
            )}
          </div>
        )
      }
    />
  );
}
