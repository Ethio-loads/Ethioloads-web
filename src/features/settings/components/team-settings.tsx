"use client";

import { UserPlus } from "lucide-react";
import { DataTable, type Column } from "@/components/data-display/data-table";
import { StatusBadge } from "@/components/data-display/status-badge";
import { Card } from "@/components/ui/card";
import { sampleStaff, type StaffMember } from "../sample-data";

const columns: Column<StaffMember>[] = [
  {
    key: "name",
    header: "Name",
    cell: (m) => (
      <div>
        <p className="font-medium">{m.name}</p>
        <p className="text-xs text-base-content/50">{m.phone}</p>
      </div>
    ),
    sortValue: (m) => m.name,
  },
  {
    key: "role",
    header: "Role",
    cell: (m) => (
      <span className={`badge badge-sm badge-soft capitalize ${m.role === "admin" ? "badge-primary" : "badge-neutral"}`}>
        {m.role}
      </span>
    ),
    sortValue: (m) => m.role,
  },
  { key: "status", header: "Status", cell: (m) => <StatusBadge status={m.status} /> },
  { key: "lastActive", header: "Last active", className: "text-base-content/60" },
  {
    key: "actions",
    header: <span className="sr-only">Actions</span>,
    className: "text-right",
    cell: (m) => (
      <button type="button" className="btn btn-ghost btn-xs">
        {m.status === "active" ? "Suspend" : "Reactivate"}
      </button>
    ),
  },
];

export function TeamSettings() {
  return (
    <div className="flex flex-col gap-5">
      <Card
        title="Staff accounts"
        subtitle="Admins manage settings and staff; agents run day-to-day operations."
        actions={
          <button type="button" className="btn btn-primary btn-sm">
            <UserPlus className="size-4" aria-hidden />
            Add staff
          </button>
        }
      >
        <DataTable columns={columns} rows={sampleStaff} getRowId={(m) => m.id} />
      </Card>

      <Card title="Role permissions" subtitle="Fixed by the platform.">
        <div className="overflow-x-auto">
          <table className="table table-sm [&_th]:font-medium [&_th]:text-base-content/50">
            <thead>
              <tr>
                <th>Permission</th>
                <th className="text-center">Admin</th>
                <th className="text-center">Agent</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Approve brokers & verify documents", true, true],
                ["Manage loads, trips & allocations", true, true],
                ["Dispatch trips", true, true],
                ["Record payments & payouts", true, false],
                ["See both sides' identities and rates", true, false],
                ["Change settings & manage staff", true, false],
              ].map(([permission, admin, agent]) => (
                <tr key={String(permission)}>
                  <td>{permission}</td>
                  <td className="text-center">{admin ? "✓" : "—"}</td>
                  <td className="text-center">{agent ? "✓" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
