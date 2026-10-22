"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { DataTable, type Column } from "@/components/data-display/data-table";
import { Pagination } from "@/components/data-display/pagination";
import { StatusBadge } from "@/components/data-display/status-badge";
import { TableToolbar } from "@/components/data-display/table-toolbar";
import { Tabs } from "@/components/layout/tabs";
import { Card } from "@/components/ui/card";
import { usePreferences } from "@/features/preferences/preferences";
import { sampleConsignments, type Consignment } from "../sample-data";

type TabValue = "all" | Consignment["status"] | "exceptions";

const tabDefs: { value: TabValue; label: string; match: (c: Consignment) => boolean }[] = [
  { value: "all", label: "All", match: () => true },
  { value: "quoted", label: "Awaiting quotes", match: (c) => c.status === "quoted" },
  { value: "booked", label: "Booked", match: (c) => c.status === "booked" },
  { value: "allocated", label: "Allocated", match: (c) => c.status === "allocated" },
  { value: "in_transit", label: "In transit", match: (c) => c.status === "in_transit" },
  { value: "exceptions", label: "Exceptions", match: (c) => Boolean(c.exception) },
];

const columns: Column<Consignment>[] = [
  {
    key: "ref",
    header: "Load",
    className: "font-mono text-xs font-medium",
    sortValue: (c) => c.ref,
  },
  {
    key: "shipper",
    header: "Shipper",
    cell: (c) => (
      <div>
        <p className="font-medium">{c.shipper.name}</p>
        <p className="text-xs text-base-content/50">{c.shipper.code}</p>
      </div>
    ),
    sortValue: (c) => c.shipper.name,
  },
  {
    key: "broker",
    header: "Broker",
    cell: (c) =>
      c.broker ? (
        <div>
          <p>{c.broker.name}</p>
          <p className="text-xs text-base-content/50">{c.broker.code}</p>
        </div>
      ) : (
        <span className="text-xs text-base-content/50">Open for quotes</span>
      ),
  },
  {
    key: "lane",
    header: "Lane",
    cell: (c) => (
      <div>
        <p className="flex items-center gap-1">
          {c.origin}
          <ArrowRight className="size-3 opacity-50" aria-label="to" />
          {c.destination}
        </p>
        <p className="text-xs text-base-content/50">{c.routeNote}</p>
      </div>
    ),
  },
  {
    key: "cargo",
    header: "Cargo",
    cell: (c) => (
      <div>
        <p>{c.cargo}</p>
        <span className="badge badge-ghost badge-sm mt-1">{c.weightQ} q</span>
      </div>
    ),
    sortValue: (c) => c.weightQ,
  },
  {
    key: "trip",
    header: "Trip",
    cell: (c) =>
      c.trip ? (
        <div>
          <p className="font-mono text-xs font-medium text-primary">{c.trip.ref}</p>
          <p className="text-xs text-base-content/50">
            {c.trip.carrier} ({c.trip.plate})
          </p>
        </div>
      ) : (
        <span className="text-xs text-base-content/50">{c.tripNote ?? "—"}</span>
      ),
  },
  {
    key: "status",
    header: "Status",
    cell: (c) => (
      <div className="flex flex-col items-start gap-1">
        <StatusBadge status={c.status} />
        {c.exception && (
          <span className="flex items-start gap-1 text-xs text-warning">
            <TriangleAlert className="mt-0.5 size-3 shrink-0" aria-hidden />
            {c.exception}
          </span>
        )}
      </div>
    ),
    sortValue: (c) => c.status,
  },
];

export function ConsignmentsTable() {
  const [tab, setTab] = useState<TabValue>("all");
  const [search, setSearch] = useState("");
  const [requestedPage, setPage] = useState(1);
  const { itemsPerPage: pageSize } = usePreferences();

  const rows = useMemo(() => {
    const match = tabDefs.find((t) => t.value === tab)!.match;
    const term = search.trim().toLowerCase();
    return sampleConsignments.filter(
      (c) =>
        match(c) &&
        (!term ||
          [c.ref, c.shipper.name, c.broker?.name, c.origin, c.destination, c.cargo, c.trip?.ref]
            .filter(Boolean)
            .some((v) => v!.toLowerCase().includes(term))),
    );
  }, [tab, search]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  // Page size can change in Settings while on a later page.
  const page = Math.min(requestedPage, pageCount);
  const pageRows = rows.slice((page - 1) * pageSize, page * pageSize);

  const tabs = tabDefs.map((t) => ({
    value: t.value,
    label: (
      <span className={t.value === "exceptions" ? "text-warning" : undefined}>
        {t.label} ({sampleConsignments.filter(t.match).length})
      </span>
    ),
  }));

  return (
    <Card
      title="Live loads & allocations"
      subtitle="Shipper → winning broker → carrier trip, across all lanes"
      actions={
        <Link href="/loads" className="link link-hover text-sm text-base-content/60">
          View all
        </Link>
      }
    >
      <div className="flex flex-col gap-4">
        <TableToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          searchPlaceholder="Filter loads…"
        />
        <div className="overflow-x-auto">
          <Tabs
            tabs={tabs}
            value={tab}
            onChange={(value) => {
              setTab(value as TabValue);
              setPage(1);
            }}
          />
        </div>
        <DataTable
          columns={columns}
          rows={pageRows}
          getRowId={(c) => c.id}
          emptyMessage="No loads match"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-base-content/60">
          <span>
            {rows.length === 0
              ? "No loads"
              : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, rows.length)} of ${rows.length}`}
          </span>
          <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </div>
      </div>
    </Card>
  );
}
