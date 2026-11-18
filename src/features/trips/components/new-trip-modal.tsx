"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/feedback/modal";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Select } from "@/components/ui/select";
import type { User } from "@/features/auth/types";
import { useLanes } from "@/features/lanes/hooks";
import { getErrorMessage } from "@/lib/api-client";
import { useCarrierOptions, useCreateTrip } from "../hooks";
import { addisToday, newTripSchema, type NewTripFormValues } from "../schemas";

type NewTripModalProps = {
  open: boolean;
  onClose: () => void;
  /** Only admin and carrier reach this (see TripsView). */
  user: User;
};

const FORM_ID = "new-trip-form";

/**
 * Post a carrier trip that brokers can consolidate their won loads onto.
 *  - admin:   picks the carrier
 *  - carrier: posts for themselves; carrierId is not sent (the backend takes
 *             it from the token)
 * The backend enforces both, plus "active carrier", "active lane" and
 * "departure not before today in Addis Ababa".
 */
export function NewTripModal({ open, onClose, user }: NewTripModalProps) {
  const { toast } = useToast();
  const isAdmin = user.role === "admin";
  const createTrip = useCreateTrip();
  const lanes = useLanes();
  const carriers = useCarrierOptions(isAdmin && open);
  const today = addisToday();

  const blank: NewTripFormValues = {
    carrierId: isAdmin ? "" : user.id,
    laneId: "",
    truckPlate: "",
    truckType: "",
    capacityQuintal: "",
    departureDate: today,
    ratePerQuintal: "",
  };
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewTripFormValues>({ resolver: zodResolver(newTripSchema), defaultValues: blank });

  function close() {
    reset(blank);
    createTrip.reset();
    onClose();
  }

  function submit(values: NewTripFormValues) {
    createTrip.mutate(
      {
        ...(isAdmin ? { carrierId: values.carrierId } : {}),
        laneId: values.laneId,
        truckPlate: values.truckPlate,
        ...(values.truckType ? { truckType: values.truckType } : {}),
        capacityQuintal: values.capacityQuintal,
        departureDate: values.departureDate,
        ratePerQuintal: values.ratePerQuintal,
      },
      {
        onSuccess: (trip) => {
          toast(`Trip #${trip.id} posted — open for allocations`, "success");
          close();
        },
      },
    );
  }

  const activeLanes = (lanes.data?.data ?? []).filter((lane) => lane.active);

  return (
    <Modal
      open={open}
      onClose={close}
      title="Post a new trip"
      actions={
        <>
          <Button variant="ghost" onClick={close} disabled={createTrip.isPending}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={createTrip.isPending}>
            Post trip
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(submit)} className="flex flex-col gap-1" noValidate>
        <p className="mb-2 text-sm text-base-content/60">
          Brokers put their won loads on open trips on the same lane. The carrier is paid the rate
          per quintal actually carried.
        </p>

        {isAdmin ? (
          <fieldset className="fieldset">
            <label className="fieldset-legend" htmlFor="carrierId">
              Carrier
            </label>
            <Select
              id="carrierId"
              placeholder={carriers.isLoading ? "Loading carriers…" : "Choose an active carrier"}
              options={(carriers.data ?? []).map((c) => ({ value: c.id, label: `${c.name} · ${c.phone}` }))}
              invalid={!!errors.carrierId}
              {...register("carrierId")}
            />
            {carriers.isError && <p className="label text-error">{getErrorMessage(carriers.error)}</p>}
            {carriers.data?.length === 0 && (
              <p className="label">No active carriers yet — activate one under Carriers.</p>
            )}
            {errors.carrierId && <p className="label text-error">{errors.carrierId.message}</p>}
          </fieldset>
        ) : (
          <p className="text-sm">
            Posting as <span className="font-medium">{user.name}</span>
          </p>
        )}

        <fieldset className="fieldset">
          <label className="fieldset-legend" htmlFor="laneId">
            Lane
          </label>
          <Select
            id="laneId"
            placeholder={lanes.isLoading ? "Loading lanes…" : "Choose a lane"}
            options={activeLanes.map((lane) => ({
              value: lane.id,
              label: `${lane.originCity} → ${lane.destinationCity}`,
            }))}
            invalid={!!errors.laneId}
            {...register("laneId")}
          />
          {lanes.isError && <p className="label text-error">{getErrorMessage(lanes.error)}</p>}
          {errors.laneId && <p className="label text-error">{errors.laneId.message}</p>}
        </fieldset>

        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <FormField
            id="truckPlate"
            label="Truck plate"
            placeholder="e.g. AA-3-12345"
            error={errors.truckPlate?.message}
            {...register("truckPlate")}
          />
          <FormField
            id="truckType"
            label="Truck type (optional)"
            placeholder="e.g. flatbed"
            error={errors.truckType?.message}
            {...register("truckType")}
          />
          <FormField
            id="capacityQuintal"
            label="Capacity (quintal)"
            inputMode="decimal"
            placeholder="e.g. 300"
            error={errors.capacityQuintal?.message}
            {...register("capacityQuintal")}
          />
          <FormField
            id="ratePerQuintal"
            label="Carrier rate (ETB / quintal)"
            inputMode="decimal"
            placeholder="e.g. 400"
            error={errors.ratePerQuintal?.message}
            {...register("ratePerQuintal")}
          />
          <FormField
            id="departureDate"
            label="Departure date"
            type="date"
            min={today}
            error={errors.departureDate?.message}
            {...register("departureDate")}
          />
        </div>

        {createTrip.isError && (
          <p role="alert" className="alert alert-error alert-soft mt-2">
            {getErrorMessage(createTrip.error)}
          </p>
        )}
      </form>
    </Modal>
  );
}
