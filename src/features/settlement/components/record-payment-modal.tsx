"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/feedback/modal";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Select } from "@/components/ui/select";
import { formatETB } from "@/lib/format";
import type { PayMethod } from "@/sample-data/settlement";

export type PaymentTarget = {
  id: string;
  /** e.g. "Charge to Horn Logistics Ltd for LD-000249" */
  title: string;
  direction: "received" | "paid";
  outstanding: number;
};

export type RecordedPayment = {
  amount: number;
  method: PayMethod;
  reference: string;
};

type RecordPaymentModalProps = {
  target: PaymentTarget | null;
  onClose: () => void;
  onRecord: (target: PaymentTarget, payment: RecordedPayment) => void;
};

const methods = [
  { value: "bank", label: "Bank transfer (CBE)" },
  { value: "telebirr", label: "telebirr" },
  { value: "cash", label: "Cash" },
];

export function RecordPaymentModal({ target, onClose, onRecord }: RecordPaymentModalProps) {
  return (
    <Modal open={target !== null} onClose={onClose} title="Record payment">
      {/* key: fresh form per target so the amount defaults to what's outstanding */}
      {target && <PaymentForm key={target.id} target={target} onClose={onClose} onRecord={onRecord} />}
    </Modal>
  );
}

function PaymentForm({
  target,
  onClose,
  onRecord,
}: {
  target: PaymentTarget;
  onClose: () => void;
  onRecord: RecordPaymentModalProps["onRecord"];
}) {
  const [error, setError] = useState<string>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const amount = Number(data.get("amount"));
    if (!(amount > 0) || amount > target.outstanding) {
      setError(`Enter an amount between 1 and ${formatETB(target.outstanding)}`);
      return;
    }
    onRecord(target, {
      amount,
      method: data.get("method") as PayMethod,
      reference: String(data.get("reference")).trim(),
    });
  }

  return (
    <form onSubmit={submit}>
      <p className="text-sm">{target.title}</p>
      <p className="mt-1 text-sm text-base-content/60">
        Outstanding: <span className="font-medium text-base-content">{formatETB(target.outstanding)}</span>
      </p>

      <div className="mt-2 grid gap-x-4 sm:grid-cols-2">
        <FormField
          id="payment-amount"
          name="amount"
          label={`Amount ${target.direction} (ETB)`}
          type="number"
          step="0.01"
          min={1}
          defaultValue={target.outstanding}
          error={error}
          required
        />
        <fieldset className="fieldset">
          <label className="fieldset-legend" htmlFor="payment-method">
            Method
          </label>
          <Select id="payment-method" name="method" options={methods} defaultValue="bank" />
        </fieldset>
        <div className="sm:col-span-2">
          <FormField
            id="payment-reference"
            name="reference"
            label="Reference"
            placeholder="e.g. CBE-99120 or telebirr transaction ID"
            required
          />
        </div>
      </div>

      <p className="mt-3 text-xs text-base-content/50">
        Record-only: this confirms money that already moved outside the platform.
      </p>

      <div className="modal-action">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Record payment</Button>
      </div>
    </form>
  );
}
