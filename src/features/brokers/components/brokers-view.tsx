"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, Briefcase, FileText, Handshake, Wallet } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { TwoLine } from "@/components/data-display/table-cells";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { formatDate, formatETB, formatNumber } from "@/lib/format";
import { loads } from "@/sample-data/operations";
import { brokers as sampleBrokers, type Broker, type BrokerStatus } from "@/sample-data/parties";
import { brokerCharges } from "@/sample-data/settlement";

type BrokerRow = Broker & {
  loadsWon: number;
  openQuotes: number;
  /** accepted ÷ decided quotes, null when nothing decided yet */
  winRate: number | null;
  outstanding: number;
};

function withStats(broker: Broker): BrokerRow {
  const quotes = loads.flatMap((l) => l.quotes).filter((q) => q.broker.code === broker.code);
  const accepted = quotes.filter((q) => q.status === "accepted").length;
  const decided = quotes.filter((q) => q.status === "accepted" || q.status === "rejected").length;
  return {
    ...broker,
    loadsWon: accepted,
    openQuotes: quotes.filter((q) => q.status === "offered" || q.status === "countered").length,
    winRate: decided ? Math.round((accepted / decided) * 100) : null,
    outstanding: brokerCharges
      .filter((c) => c.allocation.broker.code === broker.code)
      .reduce((n, c) => n + c.total - c.paidAmount, 0),
  };
}

type ActionKind = "approve" | "reject" | "suspend" | "reactivate";

const actions: Record<
  ActionKind,
  { label: string; done: string; next: BrokerStatus | null; danger: boolean; message: string }
> = {
  approve: {
    label: "Approve",
    done: "approved",
    next: "active",
    danger: false,
    message: "The broker can quote on loads in their lanes and allocate won loads to trips.",
  },
  reject: {
    label: "Reject",
    done: "rejected",
    // Rejected sign-ups are removed.
    next: null,
    danger: true,
    message: "The sign-up is declined and the broker is notified by SMS.",
  },
  suspend: {
    label: "Suspend",
    done: "suspended",
    next: "suspended",
    danger: true,
    message:
      "Open quotes are withdrawn and the broker can no longer quote or allocate. Existing allocations stay in place.",
  },
  reactivate: {
    label: "Reactivate",
    done: "reactivated",
    next: "active",
    danger: false,
    message: "The broker can quote and allocate again.",
  },
};

type PendingAction = { broker: BrokerRow; kind: ActionKind };

const tabs: TableTab<BrokerRow>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "pending", label: "Pending approval", match: (b) => b.status === "pending", tone: "warning" },
  { value: "active", label: "Active", match: (b) => b.status === "active" },
  { value: "suspended", label: "Suspended", match: (b) => b.status === "suspended" },
];

const searchText = (b: BrokerRow) => [b.name, b.code, b.phone];

export function BrokersView() {
  const { toast } = useToast();
  const [brokers, setBrokers] = useState(sampleBrokers);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const rows = useMemo(() => brokers.map(withStats), [brokers]);

  function confirm() {
    if (!pending) return;
    const { broker, kind } = pending;
    const { next, done } = actions[kind];
    setBrokers((current) =>
      next === null
        ? current.filter((b) => b.code !== broker.code)
        : current.map((b) =>
            b.code === broker.code
              ? { ...b, status: next, approvedBy: b.approvedBy ?? "Samuel Girma" }
              : b,
          ),
    );
    toast(`${broker.name} ${done}`, next === "active" ? "success" : "info");
    setPending(null);
  }

  const columns: Column<BrokerRow>[] = [
    {
      key: "name",
      header: "Broker",
      cell: (b) => <TwoLine primary={b.name} secondary={`${b.code} · ${b.phone}`} />,
      sortValue: (b) => b.name,
    },
    {
      key: "base",
      header: "Works from",
      className: "capitalize",
      cell: (b) => b.base ?? "—",
    },
    {
      key: "documents",
      header: "Documents",
      cell: (b) => (
        <span className="flex items-center gap-1 text-xs text-base-content/70">
          <FileText className="size-3.5" aria-hidden />
          {b.documents.join(", ")}
        </span>
      ),
    },
    {
      key: "loadsWon",
      header: "Loads won",
      className: "tabular-nums",
      cell: (b) => (
        <TwoLine
          primary={<span className="font-normal">{b.loadsWon}</span>}
          secondary={b.winRate === null ? "No decided quotes" : `${b.winRate}% win rate`}
        />
      ),
      sortValue: (b) => b.loadsWon,
    },
    {
      key: "openQuotes",
      header: "Open quotes",
      className: "tabular-nums",
      cell: (b) => b.openQuotes || "—",
      sortValue: (b) => b.openQuotes,
    },
    {
      key: "outstanding",
      header: "Owes platform",
      className: "text-right tabular-nums",
      cell: (b) =>
        b.outstanding ? <span className="text-warning">{formatETB(b.outstanding)}</span> : "—",
      sortValue: (b) => b.outstanding,
    },
    {
      key: "status",
      header: "Status",
      cell: (b) => (
        <TwoLine
          primary={<StatusBadge status={b.status} />}
          secondary={`Joined ${formatDate(b.joinedAt)}`}
        />
      ),
      sortValue: (b) => b.status,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (b) => (
        <div className="flex justify-end gap-1">
          {b.status === "pending" && (
            <>
              <Button size="sm" onClick={() => setPending({ broker: b, kind: "approve" })}>
                Approve
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setPending({ broker: b, kind: "reject" })}>
                Reject
              </Button>
            </>
          )}
          {b.status === "active" && (
            <Button size="sm" variant="ghost" onClick={() => setPending({ broker: b, kind: "suspend" })}>
              Suspend
            </Button>
          )}
          {b.status === "suspended" && (
            <Button size="sm" variant="ghost" onClick={() => setPending({ broker: b, kind: "reactivate" })}>
              Reactivate
            </Button>
          )}
        </div>
      ),
    },
  ];

  const active = rows.filter((b) => b.status === "active");
  const owed = rows.reduce((n, b) => n + b.outstanding, 0);
  const action = pending && actions[pending.kind];

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Active brokers"
          value={active.length}
          icon={<Briefcase className="size-5" aria-hidden />}
          hint={`${rows.filter((b) => b.base === "office").length} office · ${rows.filter((b) => b.base === "home").length} home based`}
        />
        <StatCard
          label="Pending approval"
          value={rows.filter((b) => b.status === "pending").length}
          icon={<BadgeCheck className="size-5" aria-hidden />}
          hint="Phone verified, documents uploaded"
        />
        <StatCard
          label="Open quotes"
          value={rows.reduce((n, b) => n + b.openQuotes, 0)}
          icon={<Handshake className="size-5" aria-hidden />}
          hint={`${rows.reduce((n, b) => n + b.loadsWon, 0)} loads won overall`}
        />
        <StatCard
          label="Owed by brokers"
          value={formatNumber(owed)}
          unit="ETB"
          icon={<Wallet className="size-5" aria-hidden />}
          hint="Cost share + platform fee, unpaid"
        />
      </section>

      <FilterableTable
        title="Brokers"
        subtitle="Brokers sign up with phone OTP and need admin approval before quoting."
        rows={rows}
        columns={columns}
        getRowId={(b) => b.code}
        searchText={searchText}
        searchPlaceholder="Search name, code or phone…"
        tabs={tabs}
        noun="brokers"
      />

      <ConfirmDialog
        open={pending !== null}
        onClose={() => setPending(null)}
        onConfirm={confirm}
        title={pending && action && `${action.label} ${pending.broker.name}?`}
        message={action?.message}
        confirmLabel={action?.label}
        danger={action?.danger}
      />
    </div>
  );
}
