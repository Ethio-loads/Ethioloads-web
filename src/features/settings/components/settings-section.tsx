"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type SettingsSectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
  /** Hide the Save footer for read-only sections */
  readOnly?: boolean;
};

/** One card of settings with its own Save button. */
export function SettingsSection({ title, description, children, readOnly }: SettingsSectionProps) {
  const [notice, setNotice] = useState(false);

  return (
    <Card title={title} subtitle={description}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          // TODO: send to the settings API once it exists.
          setNotice(true);
        }}
        onChange={() => setNotice(false)}
      >
        <div className="divide-y divide-base-content/5">{children}</div>
        {!readOnly && (
          <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-base-content/10 pt-4">
            {notice && (
              <p role="status" className="mr-auto flex items-center gap-1.5 text-xs text-warning">
                <Info className="size-3.5" aria-hidden />
                Not saved yet: the settings API isn&apos;t built.
              </p>
            )}
            <Button type="reset" variant="ghost" size="sm" onClick={() => setNotice(false)}>
              Reset
            </Button>
            <Button type="submit" size="sm">
              Save changes
            </Button>
          </div>
        )}
      </form>
    </Card>
  );
}

type SettingRowProps = {
  label: string;
  description?: string;
  htmlFor?: string;
  children: ReactNode;
};

/** Label and help text on the left, the control on the right. */
export function SettingRow({ label, description, htmlFor, children }: SettingRowProps) {
  return (
    <div className="grid gap-2 py-4 first:pt-0 md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] md:items-center md:gap-6">
      <div>
        <label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </label>
        {description && <p className="mt-0.5 text-xs text-base-content/60">{description}</p>}
      </div>
      <div className="flex md:justify-end">{children}</div>
    </div>
  );
}

/** Input with a fixed unit suffix, e.g. "q" or "%". */
export function UnitInput({
  unit,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { unit: string }) {
  return (
    <label className="input w-full">
      <input type="number" className="grow" {...props} />
      <span className="text-xs text-base-content/50">{unit}</span>
    </label>
  );
}
