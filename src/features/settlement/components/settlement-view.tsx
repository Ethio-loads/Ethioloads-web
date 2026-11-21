"use client";

import { useState, type ReactNode } from "react";
import { Banknote, HandCoins } from "lucide-react";
import { Tabs } from "@/components/layout/tabs";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { TwoLine } from "@/components/data-display/table-cells";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/feedback/modal";
import { FormField } from "@/components/ui/form-field";
import { getErrorMessage } from "@/lib/api-client";
import { formatETB, formatNumber } from "@/lib/format";
import { useCharges, usePayouts, useRecordCharge, useRecordPayout } from "../hooks";
import type { ChargeRow, PayMethod, PayoutRow, RecordPaymentInput } from "../types";

type PayoutTarget = { kind: "payout"; row: PayoutRow };
type ChargeTarget = { kind: "charge"; row: ChargeRow };
type PayTarget = PayoutTarget | ChargeTarget;

const etb = (v: string | number) => Number(v);

type SettlementTab = "payouts" | "charges";

/** Tab text with how many rows are still unpaid or partial. */
function TabLabel({ icon, label, open }: { icon: ReactNode; label: string; open: number }) {
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap">
      {icon}
      {label}
      {open > 0 && (
        <span className="badge badge-sm badge-warning badge-soft rounded-full">
          {open}
          <span className="sr-only"> unpaid or partial</span>
        </span>
      )}
    </span>
  );
}

export function SettlementView() {
  const payouts = usePayouts();
  const charges = useCharges();
  const [target, setTarget] = useState<PayTarget | null>(null);
  const [tab, setTab] = useState<SettlementTab>("payouts");

  const payoutRows = payouts.data?.data ?? [];
  const chargeRows = charges.data?.data ?? [];

  const totalPayoutOutstanding = payoutRows.reduce(
    (n, r) => n + etb(r.amount) - etb(r.paidAmount),
    0,
  );
  const totalChargeOutstanding = chargeRows.reduce(
    (n, r) => n + etb(r.costShare) + etb(r.platformFee) - etb(r.paidAmount),
    0,
  );

  const payoutColumns: Column<PayoutRow>[] = [
    {
      key: "carrier",
      header: "Carrier",
      cell: (r) => <TwoLine primary={r.trip.carrier.name} secondary={r.trip.carrier.phone} />,
      sortValue: (r) => r.trip.carrier.name,
    },
    {
      key: "trip",
      header: "Trip",
      className: "font-mono text-xs",
      cell: (r) => r.trip.truckPlate,
    },
    {
      key: "amount",
      header: "Total",
      className: "text-right tabular-nums",
      cell: (r) => formatETB(etb(r.amount)),
      sortValue: (r) => etb(r.amount),
    },
    {
      key: "paid",
      header: "Paid",
      className: "text-right tabular-nums text-base-content/60",
      cell: (r) => formatETB(etb(r.paidAmount)),
      sortValue: (r) => etb(r.paidAmount),
    },
    {
      key: "status",
      header: "Status",
      cell: (r) => <StatusBadge status={r.status} />,
      sortValue: (r) => r.status,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (r) => (
        <Button size="sm" variant="ghost" onClick={() => setTarget({ kind: "payout", row: r })}>
          Record
        </Button>
      ),
    },
  ];

  const chargeColumns: Column<ChargeRow>[] = [
    {
      key: "broker",
      header: "Broker",
      cell: (r) => <TwoLine primary={r.broker.name} secondary={r.broker.phone} />,
      sortValue: (r) => r.broker.name,
    },
    {
      key: "load",
      header: "Load",
      className: "font-mono text-xs",
      cell: (r) => r.allocation.load.referenceNo,
    },
    {
      key: "total",
      header: "Total",
      className: "text-right tabular-nums",
      cell: (r) => formatETB(etb(r.costShare) + etb(r.platformFee)),
      sortValue: (r) => etb(r.costShare) + etb(r.platformFee),
    },
    {
      key: "paid",
      header: "Paid",
      className: "text-right tabular-nums text-base-content/60",
      cell: (r) => formatETB(etb(r.paidAmount)),
      sortValue: (r) => etb(r.paidAmount),
    },
    {
      key: "status",
      header: "Status",
      cell: (r) => <StatusBadge status={r.status} />,
      sortValue: (r) => r.status,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (r) => (
        <Button size="sm" variant="ghost" onClick={() => setTarget({ kind: "charge", row: r })}>
          Record
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Carrier payouts owed"
          value={formatNumber(totalPayoutOutstanding)}
          unit="ETB"
          icon={<HandCoins className="size-5" aria-hidden />}
          hint={`${payoutRows.filter((r) => r.status !== "paid").length} unpaid or partial`}
        />
        <StatCard
          label="Broker charges owed"
          value={formatNumber(totalChargeOutstanding)}
          unit="ETB"
          icon={<Banknote className="size-5" aria-hidden />}
          hint={`${chargeRows.filter((r) => r.status !== "paid").length} unpaid or partial`}
        />
      </section>

      {(payouts.isError || charges.isError) && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(payouts.error ?? charges.error)}
        </p>
      )}

      {/* One table at a time, full width */}
      <Tabs
        tabs={[
          {
            value: "payouts",
            label: (
              <TabLabel
                icon={<HandCoins className="size-4" aria-hidden />}
                label="Carrier payouts"
                open={payoutRows.filter((r) => r.status !== "paid").length}
              />
            ),
          },
          {
            value: "charges",
            label: (
              <TabLabel
                icon={<Banknote className="size-4" aria-hidden />}
                label="Broker charges"
                open={chargeRows.filter((r) => r.status !== "paid").length}
              />
            ),
          },
        ]}
        value={tab}
        onChange={(value) => setTab(value as SettlementTab)}
      >
        {tab === "payouts" ? (
          <FilterableTable
            title="Carrier payouts"
            subtitle="Amount owed per trip. Created automatically from allocations."
            rows={payoutRows}
            columns={payoutColumns}
            getRowId={(r) => r.id}
            searchText={(r) => [r.trip.carrier.name, r.trip.truckPlate]}
            searchPlaceholder="Search carrier or plate…"
            noun="payouts"
            loading={payouts.isLoading}
            emptyMessage="No payouts yet"
          />
        ) : (
          <FilterableTable
            title="Broker charges"
            subtitle="Cost share + platform fee owed by brokers."
            rows={chargeRows}
            columns={chargeColumns}
            getRowId={(r) => r.id}
            searchText={(r) => [r.broker.name, r.allocation.load.referenceNo]}
            searchPlaceholder="Search broker or load…"
            noun="charges"
            loading={charges.isLoading}
            emptyMessage="No charges yet"
          />
        )}
      </Tabs>

      <RecordPaymentModal target={target} onClose={() => setTarget(null)} />
    </div>
  );
}

function RecordPaymentModal({
  target,
  onClose,
}: {
  target: PayTarget | null;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const recordPayout = useRecordPayout();
  const recordCharge = useRecordCharge();
  const [paidAmount, setPaidAmount] = useState<string>("");
  const [method, setMethod] = useState<PayMethod>("telebirr");
  const [clientError, setClientError] = useState<string>();

  // Reset when modal opens
  const total =
    target?.kind === "payout"
      ? Number(target.row.amount)
      : target?.kind === "charge"
        ? Number(target.row.costShare) + Number(target.row.platformFee)
        : 0;
  const alreadyPaid =
    target?.kind === "payout"
      ? Number(target.row.paidAmount)
      : target?.kind === "charge"
        ? Number(target.row.paidAmount)
        : 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setClientError(undefined);
    if (!target) return;
    const paid = Number(paidAmount);
    if (!Number.isFinite(paid) || paid < 0) {
      setClientError("Paid amount must be a positive number");
      return;
    }
    if (paid > total) {
      setClientError(`Paid amount exceeds total (${formatETB(total)})`);
      return;
    }
    const input: RecordPaymentInput = { paidAmount: paid, method };
    const mutation =
      target.kind === "payout"
        ? recordPayout.mutate({ id: target.row.id, input })
        : recordCharge.mutate({ id: target.row.id, input });

    // Use per-mutation callbacks via mutateAsync for a single submit handler.
    const promise =
      target.kind === "payout"
        ? recordPayout.mutateAsync({ id: target.row.id, input })
        : recordCharge.mutateAsync({ id: target.row.id, input });

    promise
      .then(() => {
        toast("Payment recorded", "success");
        setPaidAmount("");
        onClose();
      })
      .catch((err) => toast(getErrorMessage(err), "error"));
  }

  return (
    <Modal
      open={target !== null}
      onClose={onClose}
      title={target ? "Record payment" : undefined}
    >
      {target && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="rounded-field bg-base-200 p-3 text-sm">
            <div className="flex justify-between">
              <span className="text-base-content/60">Total</span>
              <span className="font-medium">{formatETB(total)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-base-content/60">Already paid</span>
              <span className="font-medium">{formatETB(alreadyPaid)}</span>
            </div>
            <div className="flex justify-between border-t border-base-300 mt-2 pt-2">
              <span className="text-base-content/60">Remaining</span>
              <span className="font-medium">{formatETB(total - alreadyPaid)}</span>
            </div>
          </div>

          <FormField
            id="paidAmount"
            label="Paid amount (ETB)"
            type="number"
            min={0}
            step="0.01"
            value={paidAmount}
            onChange={(e) => setPaidAmount(e.target.value)}
            required
          />

          <label className="form-control">
            <span className="label-text mb-1 font-medium">Method</span>
            <select
              className="select select-bordered"
              value={method}
              onChange={(e) => setMethod(e.target.value as PayMethod)}
            >
              <option value="telebirr">Telebirr</option>
              <option value="bank">Bank</option>
              <option value="cash">Cash</option>
            </select>
          </label>

          {(clientError || recordPayout.isError || recordCharge.isError) && (
            <p role="alert" className="alert alert-error alert-soft text-sm">
              {clientError ??
                getErrorMessage(recordPayout.error ?? recordCharge.error)}
            </p>
          )}

          <div className="modal-action">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={recordPayout.isPending || recordCharge.isPending}>
              {recordPayout.isPending || recordCharge.isPending
                ? "Recording…"
                : "Record payment"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}