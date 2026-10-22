"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Landmark, Percent } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { TwoLine } from "@/components/data-display/table-cells";
import { useToast } from "@/components/feedback/toast";
import { Tabs } from "@/components/layout/tabs";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatETB, formatNumber } from "@/lib/format";
import { PLATFORM_FEE_PERCENT } from "@/sample-data/operations";
import {
  brokerCharges as sampleCharges,
  carrierPayouts as samplePayouts,
  type BrokerCharge,
  type CarrierPayout,
  type Payment,
} from "@/sample-data/settlement";
import {
  RecordPaymentModal,
  type PaymentTarget,
  type RecordedPayment,
} from "./record-payment-modal";

const methodLabel = { bank: "Bank", telebirr: "telebirr", cash: "Cash" } as const;

function statusTabs<T extends Payment>(): TableTab<T>[] {
  return [
    { value: "all", label: "All", match: () => true },
    { value: "unpaid", label: "Unpaid", match: (p) => p.status === "unpaid", tone: "warning" },
    { value: "partial", label: "Partial", match: (p) => p.status === "partial" },
    { value: "paid", label: "Paid", match: (p) => p.status === "paid" },
  ];
}

const chargeTabs = statusTabs<BrokerCharge>();
const payoutTabs = statusTabs<CarrierPayout>();

function PaymentCell({ payment }: { payment: Payment }) {
  return (
    <div className="flex flex-col items-start gap-1">
      <StatusBadge status={payment.status} />
      {payment.method && (
        <span className="text-xs text-base-content/50">
          {methodLabel[payment.method]} · {payment.reference}
          {payment.paidAt && <> · {formatDateTime(payment.paidAt)}</>}
        </span>
      )}
    </div>
  );
}

function applyPayment<T extends Payment>(item: T, amount: number, total: number, payment: RecordedPayment): T {
  const paidAmount = item.paidAmount + amount;
  return {
    ...item,
    paidAmount,
    status: paidAmount >= total ? "paid" : "partial",
    method: payment.method,
    reference: payment.reference,
    paidAt: new Date().toISOString(),
  };
}

export function SettlementView() {
  const { toast } = useToast();
  const [view, setView] = useState<"charges" | "payouts">("charges");
  const [charges, setCharges] = useState(sampleCharges);
  const [payouts, setPayouts] = useState(samplePayouts);
  const [target, setTarget] = useState<PaymentTarget | null>(null);

  function record(target: PaymentTarget, payment: RecordedPayment) {
    if (target.direction === "received") {
      setCharges((current) =>
        current.map((c) => (c.id === target.id ? applyPayment(c, payment.amount, c.total, payment) : c)),
      );
    } else {
      setPayouts((current) =>
        current.map((p) => (p.id === target.id ? applyPayment(p, payment.amount, p.amount, payment) : p)),
      );
    }
    toast(`Recorded ${formatETB(payment.amount)} — ${target.title}`, "success");
    setTarget(null);
  }

  const chargeColumns: Column<BrokerCharge>[] = [
    {
      key: "broker",
      header: "Broker",
      cell: (c) => <TwoLine primary={c.allocation.broker.name} secondary={c.allocation.broker.code} />,
      sortValue: (c) => c.allocation.broker.name,
    },
    {
      key: "allocation",
      header: "Allocation",
      cell: (c) => (
        <TwoLine
          primary={
            <span className="font-mono text-xs">
              {c.allocation.load.ref} → {c.trip.ref}
            </span>
          }
          secondary={`${c.allocation.allocatedQ} q × ${formatETB(c.trip.ratePerQuintal)} · trip ${c.trip.status.replace("_", " ")}`}
        />
      ),
    },
    {
      key: "costShare",
      header: "Cost share",
      className: "text-right tabular-nums",
      cell: (c) => formatETB(c.allocation.costShare),
      sortValue: (c) => c.allocation.costShare,
    },
    {
      key: "fee",
      header: "Platform fee",
      className: "text-right tabular-nums",
      cell: (c) => formatETB(c.allocation.platformFee),
      sortValue: (c) => c.allocation.platformFee,
    },
    {
      key: "total",
      header: "Total due",
      className: "text-right tabular-nums font-medium",
      cell: (c) => (
        <TwoLine
          primary={formatETB(c.total)}
          secondary={c.status === "partial" ? `${formatETB(c.total - c.paidAmount)} left` : undefined}
        />
      ),
      sortValue: (c) => c.total,
    },
    {
      key: "status",
      header: "Payment",
      cell: (c) => <PaymentCell payment={c} />,
      sortValue: (c) => c.status,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (c) =>
        c.status !== "paid" && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              setTarget({
                id: c.id,
                title: `Charge to ${c.allocation.broker.name} for ${c.allocation.load.ref}`,
                direction: "received",
                outstanding: c.total - c.paidAmount,
              })
            }
          >
            Record
          </Button>
        ),
    },
  ];

  const payoutColumns: Column<CarrierPayout>[] = [
    {
      key: "carrier",
      header: "Carrier",
      cell: (p) => <TwoLine primary={p.trip.carrier.name} secondary={p.trip.carrier.code} />,
      sortValue: (p) => p.trip.carrier.name,
    },
    {
      key: "trip",
      header: "Trip",
      cell: (p) => (
        <TwoLine
          primary={<span className="font-mono text-xs">{p.trip.ref}</span>}
          secondary={`${p.trip.lane.originCity} → ${p.trip.lane.destinationCity}`}
        />
      ),
      sortValue: (p) => p.trip.ref,
    },
    {
      key: "carried",
      header: "Carried",
      className: "tabular-nums",
      cell: (p) => (
        <TwoLine
          primary={<span className="font-normal">{p.trip.allocatedQ} q</span>}
          secondary={`× ${formatETB(p.trip.ratePerQuintal)} · ${p.trip.allocations.length} loads`}
        />
      ),
      sortValue: (p) => p.trip.allocatedQ,
    },
    {
      key: "dispatched",
      header: "Dispatched",
      className: "text-base-content/60",
      cell: (p) => (p.trip.dispatchedAt ? formatDateTime(p.trip.dispatchedAt) : "—"),
      sortValue: (p) => p.trip.dispatchedAt,
    },
    {
      key: "amount",
      header: "Payout",
      className: "text-right tabular-nums font-medium",
      cell: (p) => formatETB(p.amount),
      sortValue: (p) => p.amount,
    },
    {
      key: "status",
      header: "Payment",
      cell: (p) => <PaymentCell payment={p} />,
      sortValue: (p) => p.status,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (p) =>
        p.status !== "paid" && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              setTarget({
                id: p.id,
                title: `Payout to ${p.trip.carrier.name} for ${p.trip.ref}`,
                direction: "paid",
                outstanding: p.amount - p.paidAmount,
              })
            }
          >
            Record
          </Button>
        ),
    },
  ];

  const receivable = charges.reduce((n, c) => n + c.total - c.paidAmount, 0);
  const payable = payouts.reduce((n, p) => n + p.amount - p.paidAmount, 0);
  const fees = charges.reduce((n, c) => n + c.allocation.platformFee, 0);
  const collected = charges.reduce((n, c) => n + c.paidAmount, 0);

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Receivable from brokers"
          value={formatNumber(receivable)}
          unit="ETB"
          icon={<ArrowDownLeft className="size-5" aria-hidden />}
          hint={`${charges.filter((c) => c.status !== "paid").length} open charges`}
        />
        <StatCard
          label="Payable to carriers"
          value={formatNumber(payable)}
          unit="ETB"
          icon={<ArrowUpRight className="size-5" aria-hidden />}
          hint={`${payouts.filter((p) => p.status !== "paid").length} dispatched trips unpaid`}
        />
        <StatCard
          label="Platform fees"
          value={formatNumber(fees)}
          unit="ETB"
          icon={<Percent className="size-5" aria-hidden />}
          hint={`${PLATFORM_FEE_PERCENT}% of cost share on ${charges.length} allocations`}
        />
        <StatCard
          label="Collected"
          value={formatNumber(collected)}
          unit="ETB"
          icon={<Landmark className="size-5" aria-hidden />}
          hint="Bank, telebirr and cash receipts"
        />
      </section>

      <Tabs
        variant="segmented"
        value={view}
        onChange={(value) => setView(value as typeof view)}
        tabs={[
          { value: "charges", label: "Broker charges" },
          { value: "payouts", label: "Carrier payouts" },
        ]}
      />

      {view === "charges" ? (
        <FilterableTable
          title="Broker charges"
          subtitle="One per allocation: the broker's cost share of the trip plus the platform fee."
          rows={charges}
          columns={chargeColumns}
          getRowId={(c) => c.id}
          searchText={(c) => [c.allocation.broker.name, c.allocation.load.ref, c.trip.ref, c.reference]}
          searchPlaceholder="Search broker, load, trip, reference…"
          tabs={chargeTabs}
          noun="charges"
        />
      ) : (
        <FilterableTable
          title="Carrier payouts"
          subtitle="One per trip, created at dispatch: quintals carried × the carrier's rate."
          rows={payouts}
          columns={payoutColumns}
          getRowId={(p) => p.id}
          searchText={(p) => [p.trip.carrier.name, p.trip.ref, p.reference]}
          searchPlaceholder="Search carrier, trip, reference…"
          tabs={payoutTabs}
          noun="payouts"
        />
      )}

      <RecordPaymentModal target={target} onClose={() => setTarget(null)} onRecord={record} />
    </div>
  );
}
