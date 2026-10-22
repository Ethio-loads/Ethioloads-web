import type { Metadata } from "next";
import { CarriersView } from "@/features/carriers/components/carriers-view";

export const metadata: Metadata = { title: "Carriers" };

export default function CarriersPage() {
  return <CarriersView />;
}
