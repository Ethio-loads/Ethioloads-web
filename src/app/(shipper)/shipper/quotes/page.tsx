import type { Metadata } from "next";
import { ShipperQuotesView } from "@/features/shipper-portal/components/quotes-view";

export const metadata: Metadata = { title: "Quotes" };

export default function ShipperQuotesPage() {
  return <ShipperQuotesView />;
}
