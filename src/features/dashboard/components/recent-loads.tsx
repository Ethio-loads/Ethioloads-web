"use client";

import Link from "next/link";
import { DataTable, type Column } from "@/components/data-display/data-table";
import { StatusBadge } from "@/components/data-display/status-badge";
import { Card } from "@/components/ui/card";
import { sampleRecentLoads, type SampleLoad } from "../sample-data";

const etb = new Intl.NumberFormat("en-ET", { maximumFractionDigits: 0 });

const columns: Column<SampleLoad>[] = [
  { key: "ref", header: "Ref", className: "font-medium" },
  { key: "route", header: "Route" },
  { key: "shipper", header: "Shipper" },
  { key: "status", header: "Status", cell: (load) => <StatusBadge status={load.status} /> },
  {
    key: "rate",
    header: "Rate (ETB)",
    className: "text-right",
    cell: (load) => etb.format(load.rate),
    sortValue: (load) => load.rate,
  },
];

export function RecentLoads() {
  return (
    <Card
      title="Recent loads"
      actions={
        <Link href="/loads" className="link link-hover text-sm text-base-content/60">
          View all
        </Link>
      }
    >
      <DataTable columns={columns} rows={sampleRecentLoads} getRowId={(load) => load.id} />
    </Card>
  );
}