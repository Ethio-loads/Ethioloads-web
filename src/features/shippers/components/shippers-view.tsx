"use client";

import { Building2, CircleCheck, CircleDashed } from "lucide-react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { StatCard } from "@/components/data-display/stat-card";
import { TwoLine } from "@/components/data-display/table-cells";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate } from "@/lib/format";
import { useShippers } from "../hooks";
import type { ShipperRow } from "../types";

const tabs: TableTab<ShipperRow>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "credit", label: "On credit terms", match: (s) => s.creditTerms !== null },
  { value: "unverified", label: "Phone unverified", match: (s) => !s.otpVerified, tone: "warning" },
];

const columns: Column<ShipperRow>[] = [
  {
    key: "name",
    header: "Shipper",
    cell: (s) => <TwoLine primary={s.user.name} secondary={s.user.phone} />,
    sortValue: (s) => s.user.name,
  },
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
    key: "verified",
    header: "Phone",
    cell: (s) =>
      s.otpVerified ? (
        <CircleCheck className="size-4 text-success" aria-label="Verified" />
      ) : (
        <CircleDashed className="size-4 text-warning" aria-label="Not verified" />
      ),
  },
  {
    key: "joined",
    header: "Joined",
    className: "text-base-content/60",
    cell: (s) => formatDate(s.user.createdAt),
    sortValue: (s) => s.user.createdAt,
  },
];

const searchText = (s: ShipperRow) => [s.user.name, s.user.phone];

export function ShippersView() {
  const { data, isLoading, isError, error } = useShippers({ take: 100 });
  const rows = data?.data ?? [];

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Shippers"
          value={rows.length}
          icon={<Building2 className="size-5" aria-hidden />}
          hint={`${rows.filter((s) => s.creditTerms).length} on credit terms`}
        />
        <StatCard
          label="Unverified phones"
          value={rows.filter((s) => !s.otpVerified).length}
          icon={<CircleDashed className="size-5" aria-hidden />}
          hint={rows.some((s) => !s.otpVerified) ? "Follow up on OTP" : "All verified"}
        />
      </section>

      <FilterableTable
        title="Shippers"
        subtitle="Shippers post loads and pay the winning broker."
        rows={rows}
        columns={columns}
        getRowId={(s) => s.userId}
        searchText={searchText}
        searchPlaceholder="Search name or phone…"
        tabs={tabs}
        noun="shippers"
        loading={isLoading}
        emptyMessage="No shippers yet"
      />
    </div>
  );
}