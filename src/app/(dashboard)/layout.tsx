import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Sidebar } from "@/components/layout/sidebar";
import { RequireAuth } from "@/components/auth/require-auth";
import { PendingBrokerBanner } from "@/components/auth/pending-broker-banner";
import { KeepBrokersOut } from "@/features/broker-portal/components/keep-brokers-out";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      {/* A9: brokers use their own portal at /broker. */}
      <KeepBrokersOut>
        <div className="flex min-h-screen flex-1 bg-base-200">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Navbar />
            <PendingBrokerBanner />
            <main className="flex-1 px-4 pb-6 sm:px-6">{children}</main>
          </div>
        </div>
      </KeepBrokersOut>
    </RequireAuth>
  );
}