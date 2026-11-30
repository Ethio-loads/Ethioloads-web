"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { BadgeCheck, Info, Lock, Palette, UserRound, type LucideIcon } from "lucide-react";
import { Tabs } from "@/components/layout/tabs";
import { Card } from "@/components/ui/card";
import { useChangePassword, useMe } from "@/features/auth/hooks";
import { useCurrentUser } from "@/features/auth/session";
import type { User } from "@/features/auth/types";
import { AppearanceSettings } from "@/features/settings/components/appearance-settings";
import { getErrorMessage } from "@/lib/api-client";

export type AccountRow = { label: string; value: ReactNode };

type PortalSettingsProps = {
  /** Subtitle of the Account card, e.g. "Your broker account on Ethio Load." */
  accountSubtitle: string;
  /** Role-specific rows shown after name and phone. */
  profileRows?: (user: User) => AccountRow[];
};

/**
 * Settings page shared by the role portals (they can't reach the admin
 * console's /settings): display preferences (this browser only), account
 * details (read-only, from /auth/me) and password change.
 */
const sections: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "appearance", label: "Appearance", icon: Palette },
  { value: "account", label: "Account", icon: UserRound },
  { value: "security", label: "Security", icon: Lock },
];

const tabs = sections.map(({ value, label, icon: Icon }) => ({
  value,
  label: (
    <span className="flex items-center gap-1.5 whitespace-nowrap">
      <Icon className="size-4" aria-hidden />
      {label}
    </span>
  ),
}));

export function PortalSettings({ accountSubtitle, profileRows }: PortalSettingsProps) {
  const [tab, setTab] = useState(sections[0].value);

  return (
    <div className="min-w-0">
      <Tabs tabs={tabs} value={tab} onChange={setTab}>
        {/* key: remount so the password form starts empty each time */}
        <div key={tab} className="max-w-4xl">
          {/* Same Appearance panel as the admin console: theme, items per page, density. */}
          {tab === "appearance" && <AppearanceSettings />}
          {tab === "account" && <AccountCard subtitle={accountSubtitle} profileRows={profileRows} />}
          {tab === "security" && <SecurityCard />}
        </div>
      </Tabs>
    </div>
  );
}

function AccountCard({ subtitle, profileRows }: Pick<PortalSettingsProps, "profileRows"> & { subtitle: string }) {
  const me = useMe();
  // Stored session first, so the card isn't empty while /auth/me loads.
  const stored = useCurrentUser();
  const user = me.data ?? stored;

  return (
    <Card title="Account" subtitle={subtitle}>
      {me.isError && !user ? (
        <p role="alert" className="alert alert-error alert-soft text-sm">
          {getErrorMessage(me.error)}
        </p>
      ) : (
        <dl className="divide-y divide-base-content/5">
          <DetailRow label="Name">{user?.name ?? "—"}</DetailRow>
          <DetailRow label="Phone">
            <span className="inline-flex items-center gap-1.5">
              {user?.phone ?? "—"}
              {user?.phoneVerified && (
                <span className="inline-flex items-center gap-0.5 text-xs text-success">
                  <BadgeCheck className="size-3.5" aria-hidden />
                  Verified
                </span>
              )}
            </span>
          </DetailRow>
          {user &&
            profileRows?.(user).map((row) => (
              <DetailRow key={row.label} label={row.label}>
                {row.value}
              </DetailRow>
            ))}
        </dl>
      )}
      <p className="mt-4 flex items-start gap-1.5 border-t border-base-content/10 pt-4 text-xs text-base-content/60">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        To change your name or phone number, contact Ethio Load operations.
      </p>
    </Card>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <dt className="text-sm text-base-content/60">{label}</dt>
      <dd className="min-w-0 truncate text-right text-sm font-medium">{children}</dd>
    </div>
  );
}

function SecurityCard() {
  // On success this signs the user out so they log in with the new password.
  const change = useChangePassword();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [clientError, setClientError] = useState<string>();

  // Same rules as the first-login /change-password page.
  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setClientError(undefined);
    if (newPassword.length < 8) return setClientError("New password must be at least 8 characters");
    if (newPassword !== confirmPassword) return setClientError("Passwords do not match");
    if (newPassword === currentPassword)
      return setClientError("New password must differ from current password");
    change.mutate({ currentPassword, newPassword });
  }

  const fields = [
    { id: "currentPassword", label: "Current password", value: currentPassword, set: setCurrentPassword, auto: "current-password" },
    { id: "newPassword", label: "New password", value: newPassword, set: setNewPassword, auto: "new-password" },
    { id: "confirmPassword", label: "Confirm new password", value: confirmPassword, set: setConfirmPassword, auto: "new-password" },
  ];

  return (
    <Card title="Security" subtitle="Change your password. You'll be signed out to log in again.">
      <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
        {fields.map((f) => (
          <label key={f.id} htmlFor={f.id} className="flex flex-col gap-1">
            <span className="text-sm font-medium">{f.label}</span>
            <input
              id={f.id}
              type="password"
              className="input w-full"
              autoComplete={f.auto}
              value={f.value}
              onChange={(e) => f.set(e.target.value)}
              required
            />
          </label>
        ))}

        {(clientError || change.isError) && (
          <p role="alert" className="alert alert-error alert-soft text-sm">
            {clientError ?? getErrorMessage(change.error)}
          </p>
        )}

        <div className="mt-1 flex justify-end border-t border-base-content/10 pt-4">
          <button type="submit" className="btn btn-primary rounded-full" disabled={change.isPending}>
            {change.isPending ? "Updating…" : "Change password"}
          </button>
        </div>
      </form>
    </Card>
  );
}
