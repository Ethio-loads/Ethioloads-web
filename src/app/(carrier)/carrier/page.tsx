import type { Metadata } from "next";
import { CarrierHome } from "@/features/carrier-portal/components/carrier-home";

export const metadata: Metadata = { title: "Carrier home" };

export default function CarrierHomePage() {
  return <CarrierHome />;
}
