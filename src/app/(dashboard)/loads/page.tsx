import type { Metadata } from "next";
import { LoadsView } from "@/features/loads/components/loads-view";

export const metadata: Metadata = { title: "Loads" };

export default function LoadsPage() {
  return <LoadsView />;
}
