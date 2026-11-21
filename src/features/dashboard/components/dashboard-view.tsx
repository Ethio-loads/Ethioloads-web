"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useCurrentUser } from "@/features/auth/session";
import { getErrorMessage } from "@/lib/api-client";
import { useDashboardSummary } from "../hooks";
import { LaneCapacity } from "./lane-capacity";
import { LiveLoadsTable } from "./live-loads-table";
import { OperationalAlerts } from "./operational-alerts";
import { RecentActivity } from "./recent-activity";
import { SummaryStats } from "./summary-stats";

/** GET /dashboard/summary is staff only. */
const STAFF_ROLES = new Set(["admin", "agent", "dispatcher"]);

function Skeleton({ className }: { className: string }) {
  return <div className={`skeleton rounded-box ${className}`} aria-hidden />;
}

/** Shippers and carriers land here after login; point them at their own pages. */
function NonStaffHome({ role }: { role: string }) {
  const link =
    role === "carrier"
      ? { href: "/trips", label: "Go to your trips" }
      : { href: "/loads", label: "Go to your loads" };
  return (
    <Card title="Welcome to Ethio Load" subtitle="The operations dashboard is for Ethio Load staff.">
      <Link href={link.href} className="btn btn-primary btn-sm rounded-full">
        {link.label}
      </Link>
    </Card>
  );
}

export function DashboardView() {
  const user = useCurrentUser();
  const isStaff = user !== null && STAFF_ROLES.has(user.role);
  const { data, isLoading, isError, error, dataUpdatedAt } = useDashboardSummary(isStaff);

  if (user && !isStaff) return <NonStaffHome role={user.role} />;

  return (
    <div className="flex flex-col gap-5">
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      {data ? (
        <SummaryStats stats={data.stats} />
      ) : (
        isLoading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 2xl:grid-cols-6">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        )
      )}

      {/* Lane capacity + loads on the left; alerts and activity down the right side */}
      <div className="grid items-start gap-5 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
          {data ? <LaneCapacity lanes={data.lanes} /> : isLoading && <Skeleton className="h-64" />}
          <LiveLoadsTable
            loads={data?.liveLoads.data ?? []}
            total={data?.liveLoads.total ?? 0}
            loading={isLoading}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-4">
          {data ? (
            <>
              <OperationalAlerts alerts={data.alerts} />
              <RecentActivity events={data.recentActivity} now={dataUpdatedAt} />
            </>
          ) : (
            isLoading && (
              <>
                <Skeleton className="h-72" />
                <Skeleton className="h-56" />
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
