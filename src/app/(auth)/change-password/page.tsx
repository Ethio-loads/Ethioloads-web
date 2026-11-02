"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { getErrorMessage } from "@/lib/api-client";
import { useChangePassword, useMe } from "@/features/auth/hooks";
import { useEffect } from "react";

export default function ChangePasswordPage() {
  const router = useRouter();
  const me = useMe();
  const change = useChangePassword();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [clientError, setClientError] = useState<string>();

  // If the user doesn't actually need to change their password, send them home.
  useEffect(() => {
    if (me.data && !me.data.mustChangePassword) {
      router.replace("/dashboard");
    }
  }, [me.data, router]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setClientError(undefined);
    if (newPassword !== confirmPassword) {
      setClientError("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      setClientError("New password must be at least 8 characters");
      return;
    }
    if (newPassword === currentPassword) {
      setClientError("New password must differ from current password");
      return;
    }
    change.mutate({ currentPassword, newPassword });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-base-200 p-4">
      <div className="card w-full max-w-md bg-base-100 p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <KeyRound className="size-10 text-primary" aria-hidden />
          <h1 className="text-2xl font-bold">Change your password</h1>
          <p className="text-sm text-base-content/60">
            Your admin gave you a temporary password. Choose a new one to continue.
          </p>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
          <label className="form-control w-full">
            <span className="label-text mb-1 font-medium">Current password</span>
            <input
              type="password"
              className="input input-bordered w-full"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </label>

          <label className="form-control w-full">
            <span className="label-text mb-1 font-medium">New password</span>
            <input
              type="password"
              className="input input-bordered w-full"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </label>

          <label className="form-control w-full">
            <span className="label-text mb-1 font-medium">Confirm new password</span>
            <input
              type="password"
              className="input input-bordered w-full"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </label>

          {(clientError || change.isError) && (
            <p role="alert" className="alert alert-error alert-soft text-sm">
              {clientError ?? getErrorMessage(change.error)}
            </p>
          )}

          <button
            type="submit"
            className="btn btn-primary mt-2"
            disabled={change.isPending}
          >
            {change.isPending ? "Updating…" : "Change password"}
          </button>
        </form>
      </div>
    </main>
  );
}