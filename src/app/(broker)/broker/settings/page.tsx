import type { Metadata } from "next";
import { BrokerSettings } from "@/features/broker-portal/components/broker-settings";

export const metadata: Metadata = { title: "Settings" };

export default function BrokerSettingsPage() {
  return <BrokerSettings />;
}
