"use client";

import { Check, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import {
  PAGE_SIZES,
  THEMES,
  resetPreferences,
  updatePreferences,
  usePreferences,
  type TableDensity,
} from "@/features/preferences/preferences";
import { SettingRow } from "./settings-section";

/** Mini preview rendered in the theme's own colors. */
function ThemePreview({ theme }: { theme: string }) {
  if (theme === "system") {
    return (
      // Half Ethio Load light, half daisyUI dark: the two themes "System" switches between.
      <div className="flex h-16 overflow-hidden rounded-field">
        <div data-theme="ethioload" className="flex flex-1 items-center justify-end bg-base-200 pr-1">
          <Monitor className="size-5 text-primary" aria-hidden />
        </div>
        <div data-theme="dark" className="flex flex-1 items-center pl-1 bg-base-200">
          <Monitor className="size-5 text-primary" aria-hidden />
        </div>
      </div>
    );
  }
  return (
    <div data-theme={theme} className="flex h-16 overflow-hidden rounded-field bg-base-200">
      <div className="w-1/4 bg-base-300" />
      <div className="flex flex-1 flex-col justify-center gap-1.5 p-2">
        <div className="h-2 w-3/4 rounded-full bg-base-content/30" />
        <div className="flex gap-1">
          <span className="size-3 rounded-full bg-primary" />
          <span className="size-3 rounded-full bg-secondary" />
          <span className="size-3 rounded-full bg-accent" />
          <span className="size-3 rounded-full bg-neutral" />
        </div>
      </div>
    </div>
  );
}

export function AppearanceSettings() {
  const prefs = usePreferences();

  return (
    <div className="flex flex-col gap-5">
      <Card
        title="Theme"
        subtitle="Applies right away and is remembered on this browser only."
      >
        <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {THEMES.map((theme) => {
            const selected = prefs.theme === theme.value;
            return (
              <button
                key={theme.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => updatePreferences({ theme: theme.value })}
                className={`rounded-box border-2 p-2 text-left transition-colors ${
                  selected ? "border-primary" : "border-transparent bg-base-200 hover:border-base-content/20"
                }`}
              >
                <ThemePreview theme={theme.value} />
                <span className="mt-2 flex items-center justify-between px-1 text-sm font-medium">
                  {theme.label}
                  {selected && <Check className="size-4 text-primary" aria-hidden />}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card title="Tables" subtitle="How lists of loads, trips and partners are shown.">
        <div className="divide-y divide-base-content/5">
          <SettingRow label="Items per page" description="Rows shown per page in tables." htmlFor="itemsPerPage">
            <Select
              id="itemsPerPage"
              value={String(prefs.itemsPerPage)}
              onChange={(e) => updatePreferences({ itemsPerPage: Number(e.target.value) })}
              options={PAGE_SIZES.map((n) => ({ value: String(n), label: `${n} rows` }))}
            />
          </SettingRow>
          <SettingRow label="Row density" description="Compact fits more rows on screen." htmlFor="tableDensity">
            <Select
              id="tableDensity"
              value={prefs.tableDensity}
              onChange={(e) => updatePreferences({ tableDensity: e.target.value as TableDensity })}
              options={[
                { value: "comfortable", label: "Comfortable" },
                { value: "compact", label: "Compact" },
              ]}
            />
          </SettingRow>
        </div>
        <div className="mt-4 flex justify-end border-t border-base-content/10 pt-4">
          <Button variant="ghost" size="sm" onClick={resetPreferences}>
            Restore defaults
          </Button>
        </div>
      </Card>
    </div>
  );
}
