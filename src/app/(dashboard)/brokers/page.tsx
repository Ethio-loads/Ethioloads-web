import type { Metadata } from "next";
import { BrokersView } from "@/features/brokers/components/brokers-view";

export const metadata: Metadata = { title: "Brokers" };

export default function BrokersPage() {
  return <BrokersView />;
}
