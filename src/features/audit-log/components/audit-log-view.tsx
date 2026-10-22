"use client";

import { useState } from "react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { TwoLine } from "@/components/data-display/table-cells";
import { Select } from "@/components/ui/select";
import { formatDateTime } from "@/lib/format";
import { auditLog, type AuditActorRole, type AuditEntry } from "@/sample-data/audit-log";

const roleClass: Record<AuditActorRole, string> = {
  admin: "badge-primary",
  agent: "badge-secondary",
  broker: "badge-info",
  carrier: "badge-accent",
  shipper: "badge-success",
  system: "badge-neutral",
};

const tabs: TableTab<AuditEntry>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "partner", label: "Partners", match: (e) => e.category === "partner" },
  { value: "load", label: "Loads & quotes", match: (e) => e.category === "load" },
  { value: "trip", label: "Trips", match: (e) => e.category === "trip" },
  { value: "settlement", label: "Settlement", match: (e) => e.category === "settlement" },
  { value: "settings", label: "Settings", match: (e) => e.category === "settings" },
  { value: "auth", label: "Sign-ins", match: (e) => e.category === "auth" },
];

const columns: Column<AuditEntry>[] = [
  {
    key: "at",
    header: "When",
    className: "whitespace-nowrap text-base-content/60",
    cell: (e) => formatDateTime(e.at),
    sortValue: (e) => e.at,
  },
  {
    key: "actor",
    header: "Actor",
    cell: (e) => (
      <div className="flex flex-col items-start gap-1">
        <span className="font-medium">{e.actor.name}</span>
        <span className={`badge badge-soft badge-xs capitalize ${roleClass[e.actor.role]}`}>
          {e.actor.role}
        </span>
      </div>
    ),
    sortValue: (e) => e.actor.name,
  },
  {
    key: "action",
    header: "Action",
    cell: (e) => <code className="text-xs">{e.action}</code>,
    sortValue: (e) => e.action,
  },
  {
    key: "target",
    header: "Target",
    className: "font-mono text-xs",
    sortValue: (e) => e.target,
  },
  {
    key: "summary",
    header: "Details",
    cell: (e) => (
      <TwoLine
        primary={<span className="font-normal">{e.summary}</span>}
        secondary={e.ip ? `IP ${e.ip}` : undefined}
      />
    ),
  },
];

const roles: AuditActorRole[] = ["admin", "agent", "broker", "carrier", "shipper", "system"];

const searchText = (e: AuditEntry) => [e.actor.name, e.action, e.target, e.summary, e.ip];

export function AuditLogView() {
  const [role, setRole] = useState("");

  return (
    <FilterableTable
      title="Audit log"
      subtitle="Every state change and sign-in, newest first. Entries cannot be edited or deleted."
      rows={auditLog}
      columns={columns}
      getRowId={(e) => e.id}
      searchText={searchText}
      searchPlaceholder="Search actor, action, target…"
      tabs={tabs}
      filter={role ? (e) => e.actor.role === role : undefined}
      filters={
        <Select
          aria-label="Filter by actor role"
          className="w-auto capitalize"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="All actors"
          options={roles.map((r) => ({ value: r, label: r.charAt(0).toUpperCase() + r.slice(1) }))}
        />
      }
      noun="entries"
    />
  );
}
