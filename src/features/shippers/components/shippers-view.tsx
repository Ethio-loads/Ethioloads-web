"use client";

import { Building2, CircleCheck, CircleDashed, Package, Receipt } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { TwoLine } from "@/components/data-display/table-cells";
import { formatDate, formatETB, formatNumber } from "@/lib/format";
import { loads, type LoadStatus } from "@/sample-data/operations";
import { shippers, type Shipper } from "@/sample-data/parties";

type ShipperRow = Shipper & {
  loadsPosted: number;
  activeLoads: number;
  freightValue: number;
  /** Delivered freight the shipper has not yet paid its broker for */
  unpaid: number;
  lastPostedAt: string | null;
};

const ACTIVE: LoadStatus[] = ["posted", "quoted", "booked", "allocated", "dispatched", "picked_up", "in_transit"];
const DELIVERED: LoadStatus[] = ["delivered", "pod_received", "invoiced", "settled"];

const rows: ShipperRow[] = shippers.map((shipper) => {
  const own = loads.filter((l) => l.shipper.code === shipper.code);
  const live = own.filter((l) => l.status !== "cancelled" && l.status !== "rejected");
  return {
    ...shipper,
    loadsPosted: own.length,
    activeLoads: own.filter((l) => ACTIVE.includes(l.status)).length,
    freightValue: live.reduce((n, l) => n + (l.sellRate ?? 0), 0),
    unpaid: own
      .filter((l) => DELIVERED.includes(l.status) && l.shipperPayStatus !== "paid")
      .reduce((n, l) => n + (l.sellRate ?? 0), 0),
    lastPostedAt: own.map((l) => l.postedAt).sort().at(-1) ?? null,
  };
});

const tabs: TableTab<ShipperRow>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "active", label: "With active loads", match: (s) => s.activeLoads > 0 },
  { value: "credit", label: "On credit terms", match: (s) => s.creditTerms !== null },
  { value: "unverified", label: "Phone unverified", match: (s) => !s.otpVerified, tone: "warning" },
];

const columns: Column<ShipperRow>[] = [
  {
    key: "name",
    header: "Shipper",
    cell: (s) => <TwoLine primary={s.name} secondary={`${s.code} · ${s.phone}`} />,
    sortValue: (s) => s.name,
  },
  { key: "city", header: "City", sortValue: (s) => s.city },
  {
    key: "terms",
    header: "Terms",
    cell: (s) =>
      s.creditTerms ? (
        <span className="badge badge-soft badge-info badge-sm">{s.creditTerms}</span>
      ) : (
        <span className="badge badge-ghost badge-sm">Prepaid</span>
      ),
    sortValue: (s) => s.creditTerms ?? "",
  },
  {
    key: "loads",
    header: "Loads",
    className: "tabular-nums",
    cell: (s) => (
      <TwoLine
        primary={<span className="font-normal">{s.loadsPosted}</span>}
        secondary={s.activeLoads ? `${s.activeLoads} active` : undefined}
      />
    ),
    sortValue: (s) => s.loadsPosted,
  },
  {
    key: "value",
    header: "Freight booked",
    className: "text-right tabular-nums",
    cell: (s) => (s.freightValue ? formatETB(s.freightValue) : "—"),
    sortValue: (s) => s.freightValue,
  },
  {
    key: "unpaid",
    header: "Unpaid to brokers",
    className: "text-right tabular-nums",
    cell: (s) => (s.unpaid ? <span className="text-warning">{formatETB(s.unpaid)}</span> : "—"),
    sortValue: (s) => s.unpaid,
  },
  {
    key: "lastPosted",
    header: "Last load",
    className: "text-base-content/60",
    cell: (s) => (s.lastPostedAt ? formatDate(s.lastPostedAt) : "—"),
    sortValue: (s) => s.lastPostedAt,
  },
  {
    key: "verified",
    header: "Phone",
    cell: (s) =>
      s.otpVerified ? (
        <CircleCheck className="size-4 text-success" aria-label="Verified" />
      ) : (
        <CircleDashed className="size-4 text-warning" aria-label="Not verified" />
      ),
  },
];

const searchText = (s: ShipperRow) => [s.name, s.code, s.phone, s.city];

export function ShippersView() {
  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Shippers"
          value={rows.length}
          icon={<Building2 className="size-5" aria-hidden />}
          hint={`${rows.filter((s) => s.creditTerms).length} on credit terms · ${rows.filter((s) => !s.otpVerified).length} unverified`}
        />
        <StatCard
          label="With active loads"
          value={rows.filter((s) => s.activeLoads > 0).length}
          icon={<Package className="size-5" aria-hidden />}
          hint={`${rows.reduce((n, s) => n + s.activeLoads, 0)} active loads in total`}
        />
        <StatCard
          label="Freight booked"
          value={formatNumber(rows.reduce((n, s) => n + s.freightValue, 0))}
          unit="ETB"
          icon={<Receipt className="size-5" aria-hidden />}
          hint="Accepted quotes, all time"
        />
        <StatCard
          label="Unpaid to brokers"
          value={formatNumber(rows.reduce((n, s) => n + s.unpaid, 0))}
          unit="ETB"
          icon={<CircleDashed className="size-5" aria-hidden />}
          hint="Delivered loads; paid directly to the broker"
        />
      </section>

      <FilterableTable
        title="Shippers"
        subtitle="Shippers post loads from the mobile app (or by phone through an agent) and pay the winning broker."
        rows={rows}
        columns={columns}
        getRowId={(s) => s.code}
        searchText={searchText}
        searchPlaceholder="Search name, code, phone, city…"
        tabs={tabs}
        noun="shippers"
      />
    </div>
  );
}
