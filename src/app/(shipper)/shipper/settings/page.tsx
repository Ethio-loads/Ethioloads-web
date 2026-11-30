import type { Metadata } from "next";
import { ShipperSettings } from "@/features/shipper-portal/components/shipper-settings";

export const metadata: Metadata = { title: "Settings" };

export default function ShipperSettingsPage() {
  return <ShipperSettings />;
}
