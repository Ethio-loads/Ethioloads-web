import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/require-auth";
import { ShippersView } from "@/features/shippers/components/shippers-view";

export const metadata: Metadata = { title: "Shippers" };

export default function ShippersPage() {
   return (
    <RequireAuth roles={["admin"]}>
      <ShippersView />
    </RequireAuth>
  );
}
