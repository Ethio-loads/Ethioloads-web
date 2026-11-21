"use client";

import { useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import { BadgeCheck, Info, Lock, Palette, UserRound, type LucideIcon } from "lucide-react";
import { StatusBadge } from "@/components/data-display/status-badge";
import { Tabs } from "@/components/layout/tabs";
import { Card } from "@/components/ui/card";
import { useChangePassword, useMe } from "@/features/auth/hooks";
import { useCurrentUser } from "@/features/auth/session";
import { AppearanceSettings } from "@/features/settings/components/appearance-settings";
import { getErrorMessage } from "@/lib/api-client";

// Same tab layout as the admin console's SettingsView.
const sections: { value: string; label: string; icon: LucideIcon; panel: ComponentType }[] = [
  // Same panel as the admin console: theme, items per page, density.
  { value: "appearance", label: "Appearance", icon: Palette, panel: AppearanceSettings },
  { value: "account", label: "Account", icon: UserRound, panel: AccountCard },
  { value: "security", label: "Security", icon: Lock, panel: SecurityCard },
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

/**
 * A9 broker settings: display preferences (this browser only), account
 * details (read-only, from /auth/me) and password change.
 */
export function BrokerSettings() {
  const [tab, setTab] = useState(sections[0].value);
  const Panel = sections.find((s) => s.value === tab)!.panel;

  return (
    <div className="min-w-0">
      <Tabs tabs={tabs} value={tab} onChange={setTab}>
        {/* key: remount so the password form starts empty each time */}
        <div key={tab} className="max-w-4xl">
          <Panel />
        </div>
      </Tabs>
    </div>
  );
}

const BASE_LABEL = { office: "Office", home: "Home" } as const;

function AccountCard() {
  const me = useMe();
  // Stored session first, so the card isn't empty while /auth/me loads.
  const stored = useCurrentUser();
  const user = me.data ?? stored;
  const profile = user?.profile?.kind === "broker" ? user.profile : null;

  return (
    <Card title="Account" subtitle="Your broker account on Ethio Load.">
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
          <DetailRow label="Account status">
            {profile ? <StatusBadge status={profile.status} /> : "—"}
          </DetailRow>
          <DetailRow label="Works from">
            {profile?.base ? BASE_LABEL[profile.base] : "Not set"}
          </DetailRow>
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
  // On success this signs the broker out so they log in with the new password.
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
    {
      id: "currentPassword",
      label: "Current password",
      value: currentPassword,
      set: setCurrentPassword,
      auto: "current-password",
    },
    {
      id: "newPassword",
      label: "New password",
      value: newPassword,
      set: setNewPassword,
      auto: "new-password",
    },
    {
      id: "confirmPassword",
      label: "Confirm new password",
      value: confirmPassword,
      set: setConfirmPassword,
      auto: "new-password",
    },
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
