"use client";

import { Clock } from "lucide-react";
import { useCurrentUser } from "@/features/auth/session";

export function PendingBrokerBanner() {
  const user = useCurrentUser();
  if (!user || user.role !== "broker") return null;
  if (user.profile?.kind !== "broker") return null;
  if (user.profile.status !== "pending") return null;

  return (
    <div className="flex items-start gap-3 border-b border-warning/40 bg-warning/10 px-4 py-3 text-sm">
      <Clock className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
      <div>
        <p className="font-medium">Your account is pending approval</p>
        <p className="text-base-content/70">
          You can browse lanes and loads, but cannot quote or allocate until an
          admin approves your account.
        </p>
      </div>
    </div>
  );
}