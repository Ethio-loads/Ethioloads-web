import { RequireAuth } from "@/components/auth/require-auth";
import { BrokersView } from "@/features/brokers/components/brokers-view";

export default function BrokersPage() {
  return (
    <RequireAuth roles={["admin"]}>
      <BrokersView />
    </RequireAuth>
  );
}