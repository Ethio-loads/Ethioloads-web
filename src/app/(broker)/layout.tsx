import type { ReactNode } from "react";
import { RequireAuth } from "@/components/auth/require-auth";
import { BrokerShell } from "@/features/broker-portal/components/broker-shell";

// A9 broker portal: brokers only. Other roles are sent to /dashboard by
// RequireAuth. The admin console's (dashboard) layout is not used here.
export default function BrokerLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth roles={["broker"]}>
      <BrokerShell>{children}</BrokerShell>
    </RequireAuth>
  );
}
