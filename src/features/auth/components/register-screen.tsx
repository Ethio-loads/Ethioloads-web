import { AuthShell } from "./auth-shell";
import { RegisterForm } from "./register-form";

const steps = [
  "Sign up with your phone number",
  "Upload your business documents",
  "Get approved and start quoting on open loads",
];

export function RegisterScreen() {
  return (
    <AuthShell
      switchLink={{ href: "/", label: "Log in" }}
      panel={{
        eyebrow: "Become an Ethio Load broker",
        heading: "Win loads on every lane you serve.",
        body: (
          <ol className="mt-5 flex flex-col gap-3">
            {steps.map((step, index) => (
              <li key={step} className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-content/15 text-xs font-semibold text-primary-content">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        ),
      }}
    >
      <RegisterForm />
    </AuthShell>
  );
}
