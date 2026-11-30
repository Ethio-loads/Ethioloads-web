"use client";

import type { ReactNode } from "react";
import { PendingBrokerBanner } from "@/components/auth/pending-broker-banner";
import { StatusBadge } from "@/components/data-display/status-badge";
import { BROKER_HOME, brokerNavItems, brokerSettingsPage } from "@/config/navigation-broker";
import { useCurrentUser } from "@/features/auth/session";
import { PortalShell } from "@/features/portal/components/portal-shell";

/** A9 broker portal frame: the shared portal shell plus the broker's status. */
export function BrokerShell({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  const status = user?.profile?.kind === "broker" ? user.profile.status : null;

  return (
    <PortalShell
      roleLabel="Broker"
      home={BROKER_HOME}
      navItems={brokerNavItems}
      settingsPage={brokerSettingsPage}
      banner={<PendingBrokerBanner />}
      accountExtra={
        status && (
          <span className="mt-1 flex items-center gap-2 text-xs text-base-content/60">
            Account <StatusBadge status={status} />
          </span>
        )
      }
    >
      {children}
    </PortalShell>
  );
}
