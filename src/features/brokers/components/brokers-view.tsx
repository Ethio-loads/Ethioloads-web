"use client";

import { useState } from "react";
import { BadgeCheck, Briefcase, Building2, Home, Phone } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { TwoLine } from "@/components/data-display/table-cells";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import {
  useBrokers,
  useApproveBroker,
  useSuspendBroker,
  useReactivateBroker,
} from "../hooks";
import type { BrokerRow, BrokerStatus } from "../types";

type ActionKind = "approve" | "suspend" | "reactivate";

const actionCopy: Record<ActionKind, { label: string; done: string; danger: boolean; message: string }> = {
  approve: {
    label: "Approve",
    done: "approved",
    danger: false,
    message: "The broker can now quote on loads and allocate won loads to trips.",
  },
  suspend: {
    label: "Suspend",
    done: "suspended",
    danger: true,
    message:
      "The broker's login is disabled, open quotes are withdrawn, and they can no longer allocate. Existing allocations stay in place.",
  },
  reactivate: {
    label: "Reactivate",
    done: "reactivated",
    danger: false,
    message: "The broker can log in again and quote/allocate.",
  },
};

type PendingAction = { broker: BrokerRow; kind: ActionKind };

const tabs: TableTab<BrokerRow>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "pending", label: "Pending approval", match: (b) => b.status === "pending", tone: "warning" },
  { value: "active", label: "Active", match: (b) => b.status === "active" },
  { value: "suspended", label: "Suspended", match: (b) => b.status === "suspended" },
];

const searchText = (b: BrokerRow) => [b.user.name, b.user.phone];

export function BrokersView() {
  const { toast } = useToast();
  const { data, isLoading, isError, error } = useBrokers({ take: 100 });
  const approve = useApproveBroker();
  const suspend = useSuspendBroker();
  const reactivate = useReactivateBroker();
  const [pending, setPending] = useState<PendingAction | null>(null);

  const rows = data?.data ?? [];

  function confirm() {
    if (!pending) return;
    const { broker, kind } = pending;
    const mut = kind === "approve" ? approve : kind === "suspend" ? suspend : reactivate;
    mut.mutate(broker.userId, {
      onSuccess: () => {
        toast(`${broker.user.name} ${actionCopy[kind].done}`, kind === "suspend" ? "info" : "success");
        setPending(null);
      },
      onError: (err) => {
        toast(getErrorMessage(err), "error");
      },
    });
  }

  const columns: Column<BrokerRow>[] = [
    {
      key: "name",
      header: "Broker",
      cell: (b) => (
        <TwoLine
          primary={b.user.name}
          secondary={
            <span className="inline-flex items-center gap-1">
              <Phone className="size-3" aria-hidden />
              {b.user.phone}
            </span>
          }
        />
      ),
      sortValue: (b) => b.user.name,
    },
    {
      key: "base",
      header: "Works from",
      className: "capitalize",
      cell: (b) =>
        b.base ? (
          <span className="inline-flex items-center gap-1">
            {b.base === "office" ? <Building2 className="size-3" aria-hidden /> : <Home className="size-3" aria-hidden />}
            {b.base}
          </span>
        ) : (
          <span className="text-base-content/50">—</span>
        ),
      sortValue: (b) => b.base ?? "",
    },
    {
      key: "phoneVerified",
      header: "Phone",
      cell: (b) =>
        b.otpVerified ? (
          <BadgeCheck className="size-4 text-success" aria-label="Verified" />
        ) : (
          <span className="text-xs text-warning">Unverified</span>
        ),
    },
    {
      key: "joined",
      header: "Joined",
      className: "text-base-content/60",
      cell: (b) => formatDate(b.user.createdAt),
      sortValue: (b) => b.user.createdAt,
    },
    {
      key: "status",
      header: "Status",
      cell: (b) => <StatusBadge status={b.status} />,
      sortValue: (b) => b.status,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (b) => (
        <div className="flex justify-end gap-1">
          {b.status === "pending" && (
            <Button size="sm" onClick={() => setPending({ broker: b, kind: "approve" })}>
              Approve
            </Button>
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
  const pendingCount = rows.filter((b) => b.status === "pending").length;

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Active brokers"
          value={active.length}
          icon={<Briefcase className="size-5" aria-hidden />}
          hint={`${active.filter((b) => b.base === "office").length} office · ${active.filter((b) => b.base === "home").length} home`}
        />
        <StatCard
          label="Pending approval"
          value={pendingCount}
          icon={<BadgeCheck className="size-5" aria-hidden />}
          hint={pendingCount ? "Review and approve" : "Nothing in queue"}
        />
      </section>

      <FilterableTable
        title="Brokers"
        subtitle="Brokers self-register via phone OTP and need admin approval before quoting."
        rows={rows}
        columns={columns}
        getRowId={(b) => b.userId}
        searchText={searchText}
        searchPlaceholder="Search name or phone…"
        tabs={tabs}
        noun="brokers"
        loading={isLoading}
        emptyMessage="No brokers yet"
      />

      <ConfirmDialog
        open={pending !== null}
        onClose={() => setPending(null)}
        onConfirm={confirm}
        title={pending && `${actionCopy[pending.kind].label} ${pending.broker.user.name}?`}
        message={pending ? actionCopy[pending.kind].message : undefined}
        confirmLabel={pending ? actionCopy[pending.kind].label : undefined}
        danger={pending ? actionCopy[pending.kind].danger : false}
      />
    </div>
  );
}