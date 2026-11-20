"use client";

import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { useToast } from "@/components/feedback/toast";
import { getErrorMessage } from "@/lib/api-client";
import { usePullOffLoad } from "../hooks";

export type PullOffTarget = {
  tripId: string;
  loadId: string;
  referenceNo: string;
};

type PullOffDialogProps = {
  /** null = closed */
  target: PullOffTarget | null;
  onClose: () => void;
};

/**
 * A5: take a load off a trip that has not been dispatched. The backend checks
 * who may do it and when (staff any time before dispatch; the broker only
 * after the departure date), removes the allocation and broker charge, and
 * moves the load back to booked.
 */
export function PullOffDialog({ target, onClose }: PullOffDialogProps) {
  const { toast } = useToast();
  const pullOff = usePullOffLoad();

  function close() {
    pullOff.reset();
    onClose();
  }

  function confirm() {
    if (!target) return;
    pullOff.mutate(
      { tripId: target.tripId, loadId: target.loadId },
      {
        onSuccess: () => {
          toast(`${target.referenceNo} pulled off trip #${target.tripId} — back to booked`, "success");
          close();
        },
      },
    );
  }

  return (
    <ConfirmDialog
      open={target !== null}
      onClose={close}
      onConfirm={confirm}
      danger
      loading={pullOff.isPending}
      title={target && `Pull ${target.referenceNo} off trip #${target.tripId}?`}
      confirmLabel="Pull off"
      message={
        <div className="flex flex-col gap-2 text-sm">
          <p>
            The load goes back to <strong>booked</strong> so it can be put on another truck. Its cost
            share and platform fee for this trip are removed.
          </p>
          {pullOff.isError && (
            <p role="alert" className="alert alert-error alert-soft">
              {getErrorMessage(pullOff.error)}
            </p>
          )}
        </div>
      }
    />
  );
}
