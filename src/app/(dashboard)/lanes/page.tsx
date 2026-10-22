import type { Metadata } from "next";
import { LanesView } from "@/features/lanes/components/lanes-view";

export const metadata: Metadata = { title: "Lanes" };

export default function LanesPage() {
  return <LanesView />;
}
