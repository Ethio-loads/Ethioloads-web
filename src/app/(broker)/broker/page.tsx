import type { Metadata } from "next";
import { BrokerHome } from "@/features/broker-portal/components/broker-home";

export const metadata: Metadata = { title: "Broker home" };

export default function BrokerHomePage() {
  return <BrokerHome />;
}
