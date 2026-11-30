import type { Metadata } from "next";
import { CarrierTripsView } from "@/features/carrier-portal/components/carrier-trips-view";

export const metadata: Metadata = { title: "My trips" };

export default function CarrierTripsPage() {
  return <CarrierTripsView />;
}
