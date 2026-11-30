import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Sidebar } from "@/components/layout/sidebar";
import { RequireAuth } from "@/components/auth/require-auth";
import { PendingBrokerBanner } from "@/components/auth/pending-broker-banner";
import { KeepPortalUsersOut } from "@/features/portal/components/keep-portal-users-out";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      {/* Brokers, shippers and carriers use their own portals (/broker, /shipper, /carrier). */}
      <KeepPortalUsersOut>
        <div className="flex min-h-screen flex-1 bg-base-200">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Navbar />
            <PendingBrokerBanner />
            <main className="flex-1 px-4 pb-6 sm:px-6">{children}</main>
          </div>
        </div>
      </KeepPortalUsersOut>
    </RequireAuth>
  );
}