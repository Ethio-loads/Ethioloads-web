import type { Metadata } from "next";
import { MyLoadsView } from "@/features/broker-portal/components/my-loads-view";

export const metadata: Metadata = { title: "My loads" };

export default function MyLoadsPage() {
  return <MyLoadsView />;
}
