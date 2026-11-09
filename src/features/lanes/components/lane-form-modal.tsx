"use client";

import { useState, type FormEvent } from "react";
import { Milestone, Pencil } from "lucide-react";
import { Modal } from "@/components/feedback/modal";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { getErrorMessage } from "@/lib/api-client";
import { useCreateLane, useUpdateLane } from "../hooks";
import type { Lane, CreateLaneInput, UpdateLaneInput } from "../types";

type LaneFormModalProps = {
  open: boolean;
  /** The lane to edit; leave out to create a new one */
  lane?: Lane | null;
  /** Current lanes, used to reject a duplicate origin → destination */
  existing: Lane[];
  onClose: () => void;
};

export function LaneFormModal({ open, lane, existing, onClose }: LaneFormModalProps) {
  const { toast } = useToast();
  const createLane = useCreateLane();
  const updateLane = useUpdateLane();
  const [clientError, setClientError] = useState<string>();

  const editing = Boolean(lane);
  const mutation = editing ? updateLane : createLane;
  // Matches the backend rule: a used lane keeps its cities (history depends on them).
  const citiesLocked = lane ? lane.loadCount + lane.tripCount > 0 : false;

  function close() {
    setClientError(undefined);
    createLane.reset();
    updateLane.reset();
    onClose();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClientError(undefined);
    const form = event.currentTarget;
    const data = new FormData(form);
    const originCity = String(data.get("origin") ?? lane?.originCity ?? "").trim();
    const destinationCity = String(data.get("destination") ?? lane?.destinationCity ?? "").trim();
    const distanceRaw = String(data.get("distance") ?? "").trim();
    const corridorRaw = String(data.get("corridor") ?? "").trim();
    const distanceKm = distanceRaw ? Number(distanceRaw) : null;
    const corridor = corridorRaw || null;

    if (!originCity || !destinationCity) {
      setClientError("Both cities are required");
      return;
    }
    if (originCity.toLowerCase() === destinationCity.toLowerCase()) {
      setClientError("Origin and destination must differ");
      return;
    }
    if (
      existing.some(
        (l) =>
          l.id !== lane?.id &&
          l.originCity.toLowerCase() === originCity.toLowerCase() &&
          l.destinationCity.toLowerCase() === destinationCity.toLowerCase(),
      )
    ) {
      setClientError("This lane already exists");
      return;
    }

    if (!lane) {
      const input: CreateLaneInput = {
        originCity,
        destinationCity,
        distanceKm: distanceKm ?? undefined,
        corridor,
        active: true,
      };
      createLane.mutate(input, {
        onSuccess: (created) => {
          toast(`Lane ${created.originCity} → ${created.destinationCity} added`, "success");
          form.reset();
          close();
        },
      });
      return;
    }

    // Send only what changed.
    const input: UpdateLaneInput = {};
    if (originCity !== lane.originCity) input.originCity = originCity;
    if (destinationCity !== lane.destinationCity) input.destinationCity = destinationCity;
    if (distanceKm !== lane.distanceKm) input.distanceKm = distanceKm;
    if (corridor !== lane.corridor) input.corridor = corridor;

    if (Object.keys(input).length === 0) {
      close();
      return;
    }
    updateLane.mutate(
      { id: lane.id, input },
      {
        onSuccess: (updated) => {
          toast(`Lane ${updated.originCity} → ${updated.destinationCity} updated`, "success");
          close();
        },
      },
    );
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={
        <span className="flex items-center gap-2">
          {editing ? <Pencil className="size-5" aria-hidden /> : <Milestone className="size-5" aria-hidden />}
          {editing ? "Edit lane" : "New lane"}
        </span>
      }
    >
      {/* Remount per lane and per opening so the defaults are always fresh */}
      <form
        key={`${lane?.id ?? "new"}-${open}`}
        onSubmit={submit}
        className="grid gap-x-4 sm:grid-cols-2"
      >
        <FormField
          id="lane-origin"
          name="origin"
          label="Origin city"
          required
          placeholder="e.g. Djibouti Port"
          defaultValue={lane?.originCity}
          disabled={citiesLocked}
        />
        <FormField
          id="lane-destination"
          name="destination"
          label="Destination city"
          required
          placeholder="e.g. Addis Ababa"
          defaultValue={lane?.destinationCity}
          disabled={citiesLocked}
        />
        {citiesLocked && lane && (
          <p className="text-xs text-base-content/60 sm:col-span-2">
            Cities can&apos;t change: {lane.loadCount} loads and {lane.tripCount} trips use this lane.
            To serve a different route, deactivate this lane and create a new one.
          </p>
        )}

        <FormField
          id="lane-distance"
          name="distance"
          label="Distance (km)"
          type="number"
          min={1}
          placeholder="e.g. 910"
          defaultValue={lane?.distanceKm ?? undefined}
        />
        <FormField
          id="lane-corridor"
          name="corridor"
          label="Corridor / route"
          placeholder="e.g. A1 via Galafi"
          defaultValue={lane?.corridor ?? undefined}
        />

        {(clientError || mutation.isError) && (
          <p role="alert" className="text-sm text-error sm:col-span-2">
            {clientError ?? getErrorMessage(mutation.error)}
          </p>
        )}

        <div className="modal-action sm:col-span-2">
          <Button variant="ghost" onClick={close} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {editing
              ? mutation.isPending ? "Saving…" : "Save changes"
              : mutation.isPending ? "Adding…" : "Add lane"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
