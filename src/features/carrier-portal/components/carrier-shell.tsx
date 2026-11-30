"use client";

import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { StatusBadge } from "@/components/data-display/status-badge";
import { Button } from "@/components/ui/button";
import { CARRIER_HOME, carrierNavItems, carrierSettingsPage } from "@/config/navigation-carrier";
import { useCurrentUser } from "@/features/auth/session";
import { PortalShell } from "@/features/portal/components/portal-shell";
import { NewTripModal } from "@/features/trips/components/new-trip-modal";

/** Carrier portal frame: the shared portal shell with "Post a trip" on every page. */
export function CarrierShell({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  const status = user?.profile?.kind === "carrier" ? user.profile.status : null;

  return (
    <PortalShell
      roleLabel="Carrier"
      home={CARRIER_HOME}
      navItems={carrierNavItems}
      settingsPage={carrierSettingsPage}
      headerAction={<PostTripButton />}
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

/**
 * Reuses the console's NewTripModal, which for a carrier posts for themselves
 * (the backend takes the carrier from the token).
 */
function PostTripButton() {
  const user = useCurrentUser();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  return (
    <>
      <Button className="rounded-full" onClick={() => setOpen(true)}>
        <Plus className="size-4" aria-hidden />
        <span className="hidden sm:inline">Post a trip</span>
        <span className="sm:hidden">Post</span>
      </Button>
      <NewTripModal open={open} onClose={() => setOpen(false)} user={user} />
    </>
  );
}
