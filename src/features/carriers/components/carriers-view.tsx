"use client";

import { useMemo, useState } from "react";
import { MessageCircle, ShieldCheck, Star, Truck } from "lucide-react";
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
import { useCarriers, useSetCarrierStatus } from "../hooks";
import type { CarrierRow, CarrierStatus } from "../types";

type PendingChange = { carrier: CarrierRow; next: CarrierStatus };

const tabs: TableTab<CarrierRow>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "active", label: "Active", match: (c) => c.status === "active" },
  { value: "inactive", label: "Inactive", match: (c) => c.status === "inactive" },
  { value: "blacklisted", label: "Blacklisted", match: (c) => c.status === "blacklisted" },
];

const searchText = (c: CarrierRow) => [c.user.name, c.user.phone, ...c.equipmentTypes];

function Rating({ value }: { value: number | null }) {
  if (value === null) return <span className="text-base-content/50">—</span>;
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`size-3.5 ${i < value ? "fill-warning text-warning" : "text-base-content/20"}`}
          aria-hidden
        />
      ))}
    </span>
  );
}

export function CarriersView() {
  const { toast } = useToast();
  const { data, isLoading, isError, error } = useCarriers({ take: 100 });
  const setStatus = useSetCarrierStatus();
  const [change, setChange] = useState<PendingChange | null>(null);

  const rows = data?.data ?? [];

  function confirm() {
    if (!change) return;
    setStatus.mutate(
      { userId: change.carrier.userId, status: change.next },
      {
        onSuccess: () => {
          toast(`${change.carrier.user.name} is now ${change.next}`, change.next === "active" ? "success" : "info");
          setChange(null);
        },
        onError: (err) => toast(getErrorMessage(err), "error"),
      },
    );
  }

  const columns: Column<CarrierRow>[] = [
    {
      key: "name",
      header: "Carrier",
      cell: (c) => <TwoLine primary={c.user.name} secondary={c.user.phone} />,
      sortValue: (c) => c.user.name,
    },
    {
      key: "equipment",
      header: "Equipment",
      cell: (c) =>
        c.equipmentTypes.length ? (
          <span className="text-xs">{c.equipmentTypes.join(" · ")}</span>
        ) : (
          <span className="text-xs text-base-content/50">—</span>
        ),
      sortValue: (c) => c.equipmentTypes.length,
    },
    {
      key: "rating",
      header: "Rating",
      cell: (c) => <Rating value={c.reputationRating} />,
      sortValue: (c) => c.reputationRating ?? 0,
    },
    {
      key: "whatsapp",
      header: "WhatsApp",
      cell: (c) =>
        c.whatsappFallback ? (
          <MessageCircle className="size-4 text-success" aria-label="WhatsApp fallback on" />
        ) : (
          <span className="text-xs text-base-content/50">Off</span>
        ),
    },
    {
      key: "verified",
      header: "Phone",
      cell: (c) =>
        c.otpVerified ? (
          <ShieldCheck className="size-4 text-success" aria-label="Verified" />
        ) : (
          <span className="text-xs text-warning">Unverified</span>
        ),
    },
    {
      key: "joined",
      header: "Joined",
      className: "text-base-content/60",
      cell: (c) => formatDate(c.user.createdAt),
      sortValue: (c) => c.user.createdAt,
    },
    {
      key: "status",
      header: "Status",
      cell: (c) => <StatusBadge status={c.status} />,
      sortValue: (c) => c.status,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (c) => (
        <div className="flex justify-end gap-1">
          {c.status === "active" ? (
            <Button size="sm" variant="ghost" onClick={() => setChange({ carrier: c, next: "blacklisted" })}>
              Blacklist
            </Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setChange({ carrier: c, next: "active" })}>
              Reactivate
            </Button>
          )}
        </div>
      ),
    },
  ];

  const active = rows.filter((c) => c.status === "active");
  const blacklisting = change?.next === "blacklisted";

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Active carriers"
          value={active.length}
          icon={<Truck className="size-5" aria-hidden />}
          hint={`${rows.length - active.length} inactive or blacklisted`}
        />
        <StatCard
          label="Total fleet"
          value={rows.length}
          icon={<ShieldCheck className="size-5" aria-hidden />}
          hint={`${active.filter((c) => c.otpVerified).length} with verified phone`}
        />
      </section>

      <FilterableTable
        title="Carriers"
        subtitle="Carriers post trips. Verify phone and blacklist only with cause."
        rows={rows}
        columns={columns}
        getRowId={(c) => c.userId}
        searchText={searchText}
        searchPlaceholder="Search name, phone, equipment…"
        tabs={tabs}
        noun="carriers"
        loading={isLoading}
        emptyMessage="No carriers yet"
      />

      <ConfirmDialog
        open={change !== null}
        onClose={() => setChange(null)}
        onConfirm={confirm}
        title={change && `${blacklisting ? "Blacklist" : "Reactivate"} ${change.carrier.user.name}?`}
        message={
          blacklisting
            ? "The carrier can no longer post trips or be dispatched to. Existing trips must be resolved first."
            : "The carrier can post trips again."
        }
        confirmLabel={blacklisting ? "Blacklist" : "Reactivate"}
        danger={blacklisting}
      />
    </div>
  );
}