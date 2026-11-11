import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/require-auth";
import { CarriersView } from "@/features/carriers/components/carriers-view";

export const metadata: Metadata = { title: "Carriers" };

export default function CarriersPage() {
  return (
    <RequireAuth roles={["admin"]}>
      <CarriersView />
    </RequireAuth>
  );
}
