"use client";

import { useMemo, useState } from "react";
import { FileWarning, MessageCircle, Route, Star, Truck, Wallet } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { TwoLine } from "@/components/data-display/table-cells";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { formatETB, formatNumber } from "@/lib/format";
import { trips } from "@/sample-data/operations";
import { carriers as sampleCarriers, type Carrier, type CarrierStatus } from "@/sample-data/parties";
import { carrierPayouts } from "@/sample-data/settlement";

type CarrierRow = Carrier & {
  trips: number;
  activeTrips: number;
  owed: number;
};

const ACTIVE_TRIP = ["open", "filling", "full", "dispatched", "in_transit"];

function withStats(carrier: Carrier): CarrierRow {
  const own = trips.filter((t) => t.carrier.code === carrier.code);
  return {
    ...carrier,
    trips: own.filter((t) => t.status !== "cancelled").length,
    activeTrips: own.filter((t) => ACTIVE_TRIP.includes(t.status)).length,
    owed: carrierPayouts
      .filter((p) => p.trip.carrier.code === carrier.code)
      .reduce((n, p) => n + p.amount - p.paidAmount, 0),
  };
}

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

const tabs: TableTab<CarrierRow>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "verify", label: "Needs verification", match: (c) => Boolean(c.pendingDocument), tone: "warning" },
  { value: "active", label: "Active", match: (c) => c.status === "active" },
  { value: "inactive", label: "Inactive", match: (c) => c.status === "inactive" },
  { value: "blacklisted", label: "Blacklisted", match: (c) => c.status === "blacklisted" },
];

const searchText = (c: CarrierRow) => [c.name, c.code, c.phone, ...c.trucks, ...c.equipmentTypes];

type StatusChange = { carrier: CarrierRow; next: CarrierStatus };

export function CarriersView() {
  const { toast } = useToast();
  const [carriers, setCarriers] = useState(sampleCarriers);
  const [change, setChange] = useState<StatusChange | null>(null);
  const rows = useMemo(() => carriers.map(withStats), [carriers]);

  function update(code: string, patch: Partial<Carrier>) {
    setCarriers((current) => current.map((c) => (c.code === code ? { ...c, ...patch } : c)));
  }

  function verify(carrier: CarrierRow) {
    update(carrier.code, { pendingDocument: undefined });
    toast(`${carrier.pendingDocument} verified for ${carrier.name}`, "success");
  }

  function confirmChange() {
    if (!change) return;
    update(change.carrier.code, { status: change.next });
    toast(`${change.carrier.name} is now ${change.next}`, change.next === "active" ? "success" : "info");
    setChange(null);
  }

  const columns: Column<CarrierRow>[] = [
    {
      key: "name",
      header: "Carrier",
      cell: (c) => <TwoLine primary={c.name} secondary={`${c.code} · ${c.phone}`} />,
      sortValue: (c) => c.name,
    },
    {
      key: "fleet",
      header: "Fleet",
      cell: (c) => (
        <div>
          <p className="font-mono text-xs">{c.trucks.join(", ")}</p>
          <p className="text-xs text-base-content/50">{c.equipmentTypes.join(" · ")}</p>
        </div>
      ),
      sortValue: (c) => c.trucks.length,
    },
    {
      key: "rating",
      header: "Rating",
      cell: (c) => <Rating value={c.rating} />,
      sortValue: (c) => c.rating,
    },
    {
      key: "trips",
      header: "Trips",
      className: "tabular-nums",
      cell: (c) => (
        <TwoLine
          primary={<span className="font-normal">{c.trips}</span>}
          secondary={c.activeTrips ? `${c.activeTrips} active` : undefined}
        />
      ),
      sortValue: (c) => c.trips,
    },
    {
      key: "owed",
      header: "Payout due",
      className: "text-right tabular-nums",
      cell: (c) => (c.owed ? formatETB(c.owed) : "—"),
      sortValue: (c) => c.owed,
    },
    {
      key: "whatsapp",
      header: "WhatsApp",
      cell: (c) =>
        c.whatsappFallback ? (
          <MessageCircle className="size-4 text-success" aria-label="WhatsApp fallback on" />
        ) : (
          <span className="text-base-content/50">Off</span>
        ),
    },
    {
      key: "status",
      header: "Status",
      cell: (c) => (
        <div className="flex max-w-56 flex-col items-start gap-1">
          <StatusBadge status={c.status} />
          {c.pendingDocument && (
            <span className="flex items-start gap-1 text-xs text-warning">
              <FileWarning className="mt-0.5 size-3 shrink-0" aria-hidden />
              {c.pendingDocument}
            </span>
          )}
          {c.note && <span className="text-xs text-base-content/50">{c.note}</span>}
        </div>
      ),
      sortValue: (c) => c.status,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (c) => (
        <div className="flex justify-end gap-1">
          {c.pendingDocument && (
            <Button size="sm" onClick={() => verify(c)}>
              Verify
            </Button>
          )}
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
      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Active carriers"
          value={active.length}
          icon={<Truck className="size-5" aria-hidden />}
          hint={`${active.reduce((n, c) => n + c.trucks.length, 0)} trucks · ${rows.length - active.length} inactive or blacklisted`}
        />
        <StatCard
          label="Documents to verify"
          value={rows.filter((c) => c.pendingDocument).length}
          icon={<FileWarning className="size-5" aria-hidden />}
          hint="Permits, libre and insurance uploads"
        />
        <StatCard
          label="Trips running"
          value={rows.reduce((n, c) => n + c.activeTrips, 0)}
          icon={<Route className="size-5" aria-hidden />}
          hint={`Avg rating ${(
            active.reduce((n, c) => n + (c.rating ?? 0), 0) / active.length
          ).toFixed(1)} across active carriers`}
        />
        <StatCard
          label="Payouts due"
          value={formatNumber(rows.reduce((n, c) => n + c.owed, 0))}
          unit="ETB"
          icon={<Wallet className="size-5" aria-hidden />}
          hint="Created at dispatch, paid once per trip"
        />
      </section>

      <FilterableTable
        title="Carriers"
        subtitle="Carriers post trips from the mobile app. Verify documents before their trips can be dispatched."
        rows={rows}
        columns={columns}
        getRowId={(c) => c.code}
        searchText={searchText}
        searchPlaceholder="Search name, plate, equipment…"
        tabs={tabs}
        noun="carriers"
      />

      <ConfirmDialog
        open={change !== null}
        onClose={() => setChange(null)}
        onConfirm={confirmChange}
        title={change && `${blacklisting ? "Blacklist" : "Reactivate"} ${change.carrier.name}?`}
        message={
          blacklisting
            ? "Open trips without allocations are cancelled and the carrier can no longer post trips. Trips already loaded must be resolved first."
            : "The carrier can post trips again."
        }
        confirmLabel={blacklisting ? "Blacklist" : "Reactivate"}
        danger={blacklisting}
      />
    </div>
  );
}
