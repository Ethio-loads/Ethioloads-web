import type { Metadata } from "next";
import { MyQuotesView } from "@/features/broker-portal/components/my-quotes-view";

export const metadata: Metadata = { title: "My quotes" };

export default function MyQuotesPage() {
  return <MyQuotesView />;
}
