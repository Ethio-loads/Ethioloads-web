"use client";

import { useState, type FormEvent } from "react";
import { StatusBadge } from "@/components/data-display/status-badge";
import { Modal } from "@/components/feedback/modal";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { getErrorMessage } from "@/lib/api-client";
import { useUpdateLoadStatus } from "../hooks";
import type { Load, LoadStatus } from "../types";

/**
 * What the modal needs from a load. A full Load fits; the carrier portal,
 * which has no load view, passes a trip allocation's load instead.
 */
export type StatusTarget = Pick<Load, "id" | "referenceNo" | "status" | "nextStatuses">;

type UpdateStatusModalProps = {
  /** null = closed */
  load: StatusTarget | null;
  onClose: () => void;
};

const FORM_ID = "update-load-status-form";

const label = (status: LoadStatus) => status.replace(/_/g, " ");

/** Statuses where a location is worth asking for (where the truck is). */
const WITH_LOCATION = new Set<LoadStatus>(["picked_up", "in_transit", "delivered"]);

/**
 * A7: move a load to its next status by hand. Only the statuses in
 * load.nextStatuses are offered (listed by the backend on GET /loads/:id) —
 * the backend owns the transitions table and re-checks on submit, so nothing
 * here decides what's allowed.
 */
export function UpdateStatusModal({ load, onClose }: UpdateStatusModalProps) {
  const { toast } = useToast();
  const update = useUpdateLoadStatus(load?.id ?? "");
  const options = load?.nextStatuses ?? [];
  const [status, setStatus] = useState<LoadStatus | null>(null);
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");

  const chosen = status && options.includes(status) ? status : null;
  const destructive = chosen === "cancelled" || chosen === "rejected";

  function close() {
    setStatus(null);
    setLocation("");
    setNote("");
    update.reset();
    onClose();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!load || !chosen) return;
    update.mutate(
      {
        status: chosen,
        ...(location.trim() ? { location: location.trim() } : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      },
      {
        onSuccess: (updated) => {
          toast(`${updated.referenceNo} is now ${label(updated.status)}`, "success");
          close();
        },
      },
    );
  }

  return (
    <Modal
      open={load !== null}
      onClose={close}
      title={load && `Update ${load.referenceNo}`}
      actions={
        <>
          <Button variant="ghost" onClick={close} disabled={update.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant={destructive ? "danger" : "primary"}
            disabled={!chosen}
            loading={update.isPending}
          >
            {chosen ? `Mark ${label(chosen)}` : "Choose a status"}
          </Button>
        </>
      }
    >
      {load && (
        <form id={FORM_ID} onSubmit={submit} className="flex flex-col gap-3" noValidate>
          <p className="flex items-center gap-2 text-sm text-base-content/60">
            Now <StatusBadge status={load.status} />
          </p>

          <fieldset className="fieldset" role="radiogroup" aria-label="New status">
            <legend className="fieldset-legend">Move to</legend>
            <div className="flex flex-wrap gap-2">
              {options.map((option) => (
                <label
                  key={option}
                  className={`btn btn-sm ${chosen === option ? "btn-primary" : "btn-outline"} capitalize`}
                >
                  <input
                    type="radio"
                    name="status"
                    className="sr-only"
                    value={option}
                    checked={chosen === option}
                    onChange={() => setStatus(option)}
                    disabled={update.isPending}
                  />
                  {label(option)}
                </label>
              ))}
            </div>
          </fieldset>

          {chosen && WITH_LOCATION.has(chosen) && (
            <FormField
              id="status-location"
              label="Location (optional)"
              placeholder="e.g. Galafi border post"
              maxLength={200}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          )}
          <FormField
            id="status-note"
            label={destructive ? "Reason (optional)" : "Note (optional)"}
            placeholder={destructive ? "e.g. Cargo no longer ready" : "e.g. Seal number 4471"}
            maxLength={500}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          {destructive && (
            <p className="text-sm text-warning">
              {chosen === "cancelled" ? "Cancelling" : "Rejecting"} is final — the load can&apos;t
              be reopened.
            </p>
          )}

          {update.isError && (
            <p role="alert" className="alert alert-error alert-soft">
              {getErrorMessage(update.error)}
            </p>
          )}
        </form>
      )}
    </Modal>
  );
}
