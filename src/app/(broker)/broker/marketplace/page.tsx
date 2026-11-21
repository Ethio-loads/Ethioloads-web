import type { Metadata } from "next";
import { MarketplaceView } from "@/features/broker-portal/components/marketplace-view";

export const metadata: Metadata = { title: "Marketplace" };

export default function MarketplacePage() {
  return <MarketplaceView />;
}
