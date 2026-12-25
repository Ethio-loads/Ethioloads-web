import type { Metadata } from "next";
import { OpenTripsView } from "@/features/broker-portal/components/open-trips-view";

export const metadata: Metadata = { title: "Open trips" };

export default function BrokerTripsPage() {
  return <OpenTripsView />;
}
