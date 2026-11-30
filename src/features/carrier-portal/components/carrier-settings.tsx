"use client";

import { StatusBadge } from "@/components/data-display/status-badge";
import { PortalSettings } from "@/features/portal/components/portal-settings";

/** Carrier settings: the shared portal settings plus carrier account rows. */
export function CarrierSettings() {
  return (
    <PortalSettings
      accountSubtitle="Your carrier account on Ethio Load."
      profileRows={(user) => {
        const profile = user.profile?.kind === "carrier" ? user.profile : null;
        return [
          { label: "Account status", value: profile ? <StatusBadge status={profile.status} /> : "—" },
          {
            label: "Equipment",
            value: profile?.equipmentTypes.length ? profile.equipmentTypes.join(", ") : "Not set",
          },
          {
            label: "Rating",
            value: profile?.reputationRating != null ? `${profile.reputationRating} / 5` : "No rating yet",
          },
        ];
      }}
    />
  );
}
