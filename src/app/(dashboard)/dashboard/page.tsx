import type { Metadata } from "next";
import { BadgeCheck, Gauge, Landmark, Package, Truck, Weight, type LucideIcon } from "lucide-react";
import { StatCard } from "@/components/data-display/stat-card";
import { CheckpointStatus } from "@/features/dashboard/components/checkpoint-status";
import { ConsignmentsTable } from "@/features/dashboard/components/consignments-table";
import { LaneCapacity } from "@/features/dashboard/components/lane-capacity";
import { OperationalAlerts } from "@/features/dashboard/components/operational-alerts";
import { sampleStats, type DashboardStat } from "@/features/dashboard/sample-data";

export const metadata: Metadata = { title: "Dashboard" };

const statIcons: Record<DashboardStat["key"], LucideIcon> = {
  loads: Package,
  trips: Truck,
  payload: Weight,
  utilization: Gauge,
  verifications: BadgeCheck,
  settlement: Landmark,
};

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-5">
      <section
        aria-label="Summary"
        className="grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-6"
      >
        {sampleStats.map(({ key, ...stat }) => {
          const Icon = statIcons[key];
          return <StatCard key={key} {...stat} icon={<Icon className="size-5" aria-hidden />} />;
        })}
      </section>

      <LaneCapacity />

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <ConsignmentsTable />
        </div>
        <div className="flex flex-col gap-5">
          <OperationalAlerts />
          <CheckpointStatus />
        </div>
      </div>
    </div>
  );
}
