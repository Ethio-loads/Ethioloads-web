import { AuthShell } from "./auth-shell";
import { LoginForm } from "./login-form";

export function LoginScreen() {
  return (
    <AuthShell
      switchLink={{ href: "/register", label: "Join us" }}
      panel={{
        eyebrow: "Move freight across Ethiopia",
        heading: "Open loads. Fair bids. On-time delivery.",
        body: "Shippers, brokers and carriers on one transparent marketplace.",
      }}
    >
      <LoginForm />
    </AuthShell>
  );
}
