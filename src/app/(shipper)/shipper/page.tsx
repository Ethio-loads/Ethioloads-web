import type { Metadata } from "next";
import { ShipperHome } from "@/features/shipper-portal/components/shipper-home";

export const metadata: Metadata = { title: "Shipper home" };

export default function ShipperHomePage() {
  return <ShipperHome />;
}
