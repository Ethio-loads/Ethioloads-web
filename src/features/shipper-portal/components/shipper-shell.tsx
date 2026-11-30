"use client";

import type { ReactNode } from "react";
import { SHIPPER_HOME, shipperNavItems, shipperSettingsPage } from "@/config/navigation-shipper";
import { PortalShell } from "@/features/portal/components/portal-shell";
import { PostLoadButton } from "./post-load-button";

/** Shipper portal frame: the shared portal shell with "Post a load" on every page. */
export function ShipperShell({ children }: { children: ReactNode }) {
  return (
    <PortalShell
      roleLabel="Shipper"
      home={SHIPPER_HOME}
      navItems={shipperNavItems}
      settingsPage={shipperSettingsPage}
      headerAction={<PostLoadButton />}
    >
      {children}
    </PortalShell>
  );
}
