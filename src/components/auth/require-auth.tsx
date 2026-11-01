"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCurrentUser, useIsClient } from "@/features/auth/session";

type Props = {
  children: React.ReactNode;
  /** Roles allowed. Omit for any authenticated user. */
  roles?: Array<"admin" | "agent" | "dispatcher" | "shipper" | "carrier" | "broker">;
};

export function RequireAuth({ children, roles }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useCurrentUser();
  const isClient = useIsClient();

  useEffect(() => {
    if (!isClient) return;
    if (!user) {
      router.replace(`/?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.mustChangePassword && pathname !== "/change-password") {
      router.replace("/change-password");
      return;
    }
    if (roles && !roles.includes(user.role)) {
      router.replace("/dashboard");
    }
  }, [isClient, user, pathname, roles, router]);

  // Render nothing on the server / during hydration to avoid flashes.
  if (!isClient) return null;
  if (!user) return null;
  if (user.mustChangePassword) return null;
  if (roles && !roles.includes(user.role)) return null;

  return <>{children}</>;
}