"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { PORTAL_HOMES } from "@/config/navigation-portal";
import { useCurrentUser } from "@/features/auth/session";

/**
 * Wraps the admin console's (dashboard) layout: brokers, shippers and carriers use their
 * own portals (config/navigation-portal.ts PORTAL_HOMES), so they are sent
 * there instead of seeing console pages. Staff pass straight through. Use
 * inside RequireAuth, which renders only on the client once the user is known.
 *
 * UI routing only: the backend still enforces what each role may read.
 */
export function KeepPortalUsersOut({ children }: { children: ReactNode }) {
  const router = useRouter();
  const role = useCurrentUser()?.role;
  const portalHome = role ? PORTAL_HOMES[role] : undefined;

  useEffect(() => {
    if (portalHome) router.replace(portalHome);
  }, [portalHome, router]);

  // Render nothing while redirecting, so a portal user never sees a console page.
  if (portalHome) return null;
  return <>{children}</>;
}
