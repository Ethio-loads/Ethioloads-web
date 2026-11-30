"use client";

import { StatusBadge } from "@/components/data-display/status-badge";
import { PortalSettings } from "@/features/portal/components/portal-settings";

const BASE_LABEL = { office: "Office", home: "Home" } as const;

/** A9 broker settings: the shared portal settings plus broker account rows. */
export function BrokerSettings() {
  return (
    <PortalSettings
      accountSubtitle="Your broker account on Ethio Load."
      profileRows={(user) => {
        const profile = user.profile?.kind === "broker" ? user.profile : null;
        return [
          { label: "Account status", value: profile ? <StatusBadge status={profile.status} /> : "—" },
          { label: "Works from", value: profile?.base ? BASE_LABEL[profile.base] : "Not set" },
        ];
      }}
    />
  );
}
