import { redirect } from "next/navigation";

// The login screen lives at "/"; keep /login working for old links.
export default function LoginPage() {
  redirect("/");
}
