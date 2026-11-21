"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { BROKER_HOME } from "@/config/navigation-broker";
import { useCurrentUser } from "@/features/auth/session";

/**
 * Wraps the admin console's (dashboard) layout: brokers use the A9 broker
 * portal, so they are sent to /broker instead of seeing console pages.
 * Every other role passes straight through. Use inside RequireAuth, which
 * already renders only on the client once the user is known.
 *
 * UI routing only: the backend still enforces what each role may read.
 */
export function KeepBrokersOut({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isBroker = useCurrentUser()?.role === "broker";

  useEffect(() => {
    if (isBroker) router.replace(BROKER_HOME);
  }, [isBroker, router]);

  // Render nothing while redirecting, so a broker never sees a console page.
  if (isBroker) return null;
  return <>{children}</>;
}
