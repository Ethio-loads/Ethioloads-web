"use client";

import { useMemo, useState } from "react";
import type { Column } from "@/components/data-display/data-table";
import { FilterableTable, type TableTab } from "@/components/data-display/filterable-table";
import { TwoLine } from "@/components/data-display/table-cells";
import { Select } from "@/components/ui/select";
import { getErrorMessage } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import { useAuditLog } from "../hooks";
import type { AuditActorRole, AuditRow } from "../types";

type Category = "auth" | "partner" | "load" | "trip" | "settlement" | "settings";

function categoryOf(action: string): Category {
  if (action.startsWith("auth.")) return "auth";
  if (
    action.startsWith("user.") ||
    action.startsWith("broker.") ||
    action.startsWith("carrier.")
  ) {
    return "partner";
  }
  if (action.startsWith("load.") || action.startsWith("quote.")) return "load";
  if (action.startsWith("trip.") || action.startsWith("allocation.")) return "trip";
  if (action.startsWith("payment.") || action.startsWith("shipper_pay")) return "settlement";
  return "settings";
}

function humanAction(action: string) {
  return action.replace(/\./g, " ").replace(/_/g, " ");
}

const roleClass: Record<AuditActorRole, string> = {
  admin: "badge-primary",
  agent: "badge-secondary",
  dispatcher: "badge-secondary",
  broker: "badge-info",
  carrier: "badge-accent",
  shipper: "badge-success",
};

const tabs: TableTab<AuditRow>[] = [
  { value: "all", label: "All", match: () => true },
  { value: "partner", label: "Partners", match: (e) => categoryOf(e.action) === "partner" },
  { value: "load", label: "Loads & quotes", match: (e) => categoryOf(e.action) === "load" },
  { value: "trip", label: "Trips", match: (e) => categoryOf(e.action) === "trip" },
  { value: "settlement", label: "Settlement", match: (e) => categoryOf(e.action) === "settlement" },
  { value: "settings", label: "Settings", match: (e) => categoryOf(e.action) === "settings" },
  { value: "auth", label: "Sign-ins", match: (e) => categoryOf(e.action) === "auth" },
];

const columns: Column<AuditRow>[] = [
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
        <span className="font-medium">{e.actor?.name ?? e.actorName ?? "System"}</span>
        {e.actor?.role && (
          <span className={`badge badge-soft badge-xs capitalize ${roleClass[e.actor.role]}`}>
            {e.actor.role}
          </span>
        )}
      </div>
    ),
    sortValue: (e) => e.actor?.name ?? e.actorName ?? "System",
  },
  {
    key: "action",
    header: "Action",
    cell: (e) => (
      <code className="text-xs capitalize">{humanAction(e.action)}</code>
    ),
    sortValue: (e) => e.action,
  },
  {
    key: "target",
    header: "Target",
    className: "font-mono text-xs",
    cell: (e) => `${e.subjectType} #${e.subjectId}`,
    sortValue: (e) => `${e.subjectType}#${e.subjectId}`,
  },
  {
    key: "summary",
    header: "Details",
    cell: (e) => (
      <TwoLine
        primary={
          <span className="font-normal text-sm text-base-content/70">
            {e.meta && Object.keys(e.meta).length
              ? Object.entries(e.meta)
                  .slice(0, 3)
                  .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
                  .join(" · ")
              : "—"}
          </span>
        }
        secondary={e.ip ? `IP ${e.ip}` : undefined}
      />
    ),
  },
];

const searchText = (e: AuditRow) => [
  e.actor?.name ?? e.actorName ?? "",
  e.action,
  e.subjectType,
  e.subjectId,
  e.ip ?? "",
];

const roleFilters: AuditActorRole[] = [
  "admin",
  "agent",
  "dispatcher",
  "broker",
  "carrier",
  "shipper",
];

export function AuditLogView() {
  const [role, setRole] = useState("");
  const { data, isLoading, isError, error } = useAuditLog({ take: 200 });

  const rows = data?.data ?? [];
  const filtered = useMemo(
    () => (role ? rows.filter((r) => r.actor?.role === role) : rows),
    [rows, role],
  );

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <FilterableTable
        title="Audit log"
        subtitle="Every state change and sign-in, newest first. Entries cannot be edited or deleted."
        rows={filtered}
        columns={columns}
        getRowId={(e) => e.id}
        searchText={searchText}
        searchPlaceholder="Search actor, action, target…"
        tabs={tabs}
        filter={role ? (e) => e.actor?.role === role : undefined}
        filters={
          <Select
            aria-label="Filter by actor role"
            className="w-auto capitalize"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="All actors"
            options={roleFilters.map((r) => ({
              value: r,
              label: r.charAt(0).toUpperCase() + r.slice(1),
            }))}
          />
        }
        noun="entries"
        loading={isLoading}
        emptyMessage="No audit entries yet"
      />
    </div>
  );
}