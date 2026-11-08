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
import { useCreateLoad, useShipperOptions } from "../hooks";
import { newLoadSchema, type NewLoadFormValues } from "../schemas";

type NewLoadModalProps = {
  open: boolean;
  onClose: () => void;
  /** Only admin and shipper reach this (see LoadsView). */
  user: User;
};

const FORM_ID = "new-load-form";

/**
 * Post a load to the marketplace. No broker and no price: brokers quote on it,
 * and the accepted quote sets the broker and sell rate.
 *  - admin:   picks the shipper; recorded as postedVia "agent"
 *  - shipper: posts for themselves; recorded as postedVia "app"
 * The backend enforces both rules (a shipper can only post for themselves).
 */
export function NewLoadModal({ open, onClose, user }: NewLoadModalProps) {
  const { toast } = useToast();
  const isAdmin = user.role === "admin";
  const createLoad = useCreateLoad();
  const lanes = useLanes();
  const shippers = useShipperOptions(isAdmin && open);

  const blank: NewLoadFormValues = {
    shipperId: isAdmin ? "" : user.id,
    laneId: "",
    cargoDescription: "",
    cargoType: "",
    weightQuintal: "",
  };
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NewLoadFormValues>({ resolver: zodResolver(newLoadSchema), defaultValues: blank });

  function close() {
    reset(blank);
    createLoad.reset();
    onClose();
  }

  function submit(values: NewLoadFormValues) {
    createLoad.mutate(
      {
        shipperId: values.shipperId,
        laneId: values.laneId,
        cargoDescription: values.cargoDescription,
        ...(values.cargoType ? { cargoType: values.cargoType } : {}),
        weightQuintal: values.weightQuintal,
        postedVia: isAdmin ? "agent" : "app",
      },
      {
        onSuccess: (load) => {
          toast(`Load ${load.referenceNo} posted — open for quotes`, "success");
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
      title="Post a new load"
      actions={
        <>
          <Button variant="ghost" onClick={close} disabled={createLoad.isPending}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} loading={createLoad.isPending}>
            Post load
          </Button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(submit)} className="flex flex-col gap-1" noValidate>
        <p className="mb-2 text-sm text-base-content/60">
          The load goes to the marketplace with no broker. Brokers send quotes, and the accepted
          quote sets the broker and price.
        </p>

        {isAdmin ? (
          <fieldset className="fieldset">
            <label className="fieldset-legend" htmlFor="shipperId">
              Shipper
            </label>
            <Select
              id="shipperId"
              placeholder={shippers.isLoading ? "Loading shippers…" : "Choose a shipper"}
              options={(shippers.data ?? []).map((s) => ({ value: s.id, label: `${s.name} · ${s.phone}` }))}
              invalid={!!errors.shipperId}
              {...register("shipperId")}
            />
            {shippers.isError && <p className="label text-error">{getErrorMessage(shippers.error)}</p>}
            {errors.shipperId && <p className="label text-error">{errors.shipperId.message}</p>}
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

        <FormField
          id="cargoDescription"
          label="Cargo"
          placeholder="e.g. Coffee beans in 60 kg bags"
          error={errors.cargoDescription?.message}
          {...register("cargoDescription")}
        />
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <FormField
            id="cargoType"
            label="Cargo type (optional)"
            placeholder="e.g. agri"
            error={errors.cargoType?.message}
            {...register("cargoType")}
          />
          <FormField
            id="weightQuintal"
            label="Weight (quintal)"
            inputMode="decimal"
            placeholder="e.g. 120"
            error={errors.weightQuintal?.message}
            {...register("weightQuintal")}
          />
        </div>

        {createLoad.isError && (
          <p role="alert" className="alert alert-error alert-soft mt-2">
            {getErrorMessage(createLoad.error)}
          </p>
        )}
      </form>
    </Modal>
  );
}
