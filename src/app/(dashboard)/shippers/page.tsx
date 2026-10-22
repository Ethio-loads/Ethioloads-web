import type { Metadata } from "next";
import { ShippersView } from "@/features/shippers/components/shippers-view";

export const metadata: Metadata = { title: "Shippers" };

export default function ShippersPage() {
  return <ShippersView />;
}
