import { RequireAuth } from "@/components/auth/require-auth";
import { SettlementView } from "@/features/settlement/components/settlement-view";

export default function SettlementPage() {
  return (
    <RequireAuth roles={["admin"]}>
      <SettlementView />
    </RequireAuth>
  );
}