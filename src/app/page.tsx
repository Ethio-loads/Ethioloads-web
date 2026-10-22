import type { Metadata } from "next";
import { LoginScreen } from "@/features/auth/components/login-screen";

export const metadata: Metadata = { title: "Log in" };

export default function Home() {
  return <LoginScreen />;
}
