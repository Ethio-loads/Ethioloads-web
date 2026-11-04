"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Truck } from "lucide-react";
import { getErrorMessage } from "@/lib/api-client";
import { useRegisterBroker, useVerifyBrokerOtp } from "@/features/auth/hooks";

type Step = "form" | "otp" | "done";

export default function RegisterPage() {
  const [step, setStep] = useState<Step>("form");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [clientError, setClientError] = useState<string>();

  const register = useRegisterBroker();
  const verify = useVerifyBrokerOtp();

  function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setClientError(undefined);
    if (password.length < 8) {
      setClientError("Password must be at least 8 characters");
      return;
    }
    register.mutate(
      { name, phone, password },
      { onSuccess: () => setStep("otp") },
    );
  }

  function submitOtp(e: React.FormEvent) {
    e.preventDefault();
    setClientError(undefined);
    if (!/^\d{6}$/.test(otp)) {
      setClientError("Enter the 6-digit code from the SMS");
      return;
    }
    verify.mutate({ phone, code: otp }, { onSuccess: () => setStep("done") });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-base-200 p-4">
      <div className="card w-full max-w-md bg-base-100 p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <Truck className="size-10 text-primary" aria-hidden />
          <h1 className="text-2xl font-bold">Become an Ethio Load broker</h1>
          <p className="text-sm text-base-content/60">
            {step === "form" && "Create your account with your phone number."}
            {step === "otp" && "Enter the code we texted you."}
            {step === "done" && "Your account is awaiting admin approval."}
          </p>
        </div>

        {step === "form" && (
          <form onSubmit={submitForm} className="flex flex-col gap-3" noValidate>
            <label className="form-control w-full">
              <span className="label-text mb-1 font-medium">Full name</span>
              <input
                type="text"
                className="input input-bordered w-full"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label className="form-control w-full">
              <span className="label-text mb-1 font-medium">Phone</span>
              <input
                type="tel"
                className="input input-bordered w-full"
                placeholder="0911223344"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </label>
            <label className="form-control w-full">
              <span className="label-text mb-1 font-medium">Password</span>
              <input
                type="password"
                className="input input-bordered w-full"
                autoComplete="new-password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            {(clientError || register.isError) && (
              <p role="alert" className="alert alert-error alert-soft text-sm">
                {clientError ?? getErrorMessage(register.error)}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary mt-2"
              disabled={register.isPending}
            >
              {register.isPending ? "Creating account…" : "Create account"}
            </button>

            <p className="mt-2 text-center text-sm text-base-content/70">
              Already have an account?{" "}
              <Link href="/" className="link link-primary">
                Log in
              </Link>
            </p>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={submitOtp} className="flex flex-col gap-3" noValidate>
            <p className="text-sm text-base-content/70">
              We sent a 6-digit code to <strong>{phone}</strong>.
            </p>
            <label className="form-control w-full">
              <span className="label-text mb-1 font-medium">Verification code</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                className="input input-bordered w-full tracking-widest"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                required
              />
            </label>

            {(clientError || verify.isError) && (
              <p role="alert" className="alert alert-error alert-soft text-sm">
                {clientError ?? getErrorMessage(verify.error)}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary mt-2"
              disabled={verify.isPending}
            >
              {verify.isPending ? "Verifying…" : "Verify phone"}
            </button>
          </form>
        )}

        {step === "done" && (
          <div className="flex flex-col gap-4 text-center">
            <ShieldCheck className="mx-auto size-12 text-success" aria-hidden />
            <p className="text-sm text-base-content/70">
              Your phone is verified. An Ethio Load admin will review your
              application and approve you within one business day. You can
              already log in to browse available loads.
            </p>
            <Link href="/" className="btn btn-primary">
              Go to login
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}