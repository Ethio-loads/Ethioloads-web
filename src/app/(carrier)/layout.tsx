import type { ReactNode } from "react";
import { RequireAuth } from "@/components/auth/require-auth";
import { CarrierShell } from "@/features/carrier-portal/components/carrier-shell";

// Carrier portal: carriers only. Other roles are sent to /dashboard by
// RequireAuth (and portal users on from there to their own portal). The admin
// console's (dashboard) layout is not used here.
export default function CarrierLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth roles={["carrier"]}>
      <CarrierShell>{children}</CarrierShell>
    </RequireAuth>
  );
}
