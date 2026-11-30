import type { Metadata } from "next";
import { CarrierSettings } from "@/features/carrier-portal/components/carrier-settings";

export const metadata: Metadata = { title: "Settings" };

export default function CarrierSettingsPage() {
  return <CarrierSettings />;
}
