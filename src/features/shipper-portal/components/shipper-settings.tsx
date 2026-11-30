"use client";

import { PortalSettings } from "@/features/portal/components/portal-settings";

/** Shipper settings: the shared portal settings plus the shipper's credit terms. */
export function ShipperSettings() {
  return (
    <PortalSettings
      accountSubtitle="Your shipper account on Ethio Load."
      profileRows={(user) => {
        const profile = user.profile?.kind === "shipper" ? user.profile : null;
        return [{ label: "Credit terms", value: profile?.creditTerms || "None" }];
      }}
    />
  );
}
