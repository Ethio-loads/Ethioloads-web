import { RequireAuth } from "@/components/auth/require-auth";
import { AuditLogView } from "@/features/audit-log/components/audit-log-view";

export default function AuditLogPage() {
  return (
    <RequireAuth roles={["admin"]}>
      <AuditLogView />
    </RequireAuth>
  );
}