import type { Metadata } from "next";
import { ShipperLoadsView } from "@/features/shipper-portal/components/my-loads-view";

export const metadata: Metadata = { title: "My loads" };

export default function ShipperLoadsPage() {
  return <ShipperLoadsView />;
}
