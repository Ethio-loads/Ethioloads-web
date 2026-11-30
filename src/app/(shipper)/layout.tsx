import type { ReactNode } from "react";
import { RequireAuth } from "@/components/auth/require-auth";
import { ShipperShell } from "@/features/shipper-portal/components/shipper-shell";

// Shipper portal: shippers only. Other roles are sent to /dashboard by
// RequireAuth (and brokers on from there to /broker). The admin console's
// (dashboard) layout is not used here.
export default function ShipperLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth roles={["shipper"]}>
      <ShipperShell>{children}</ShipperShell>
    </RequireAuth>
  );
}
