"use client";

import { useId, type ReactNode } from "react";

export type TabItem = {
  value: string;
  label: ReactNode;
};

/** underline: section tabs · segmented: pill switcher like Week / Month / Year */
export type TabsVariant = "underline" | "segmented";

type TabsProps = {
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
  variant?: TabsVariant;
  /** Content of the active tab */
  children?: ReactNode;
};

const listClass: Record<TabsVariant, string> = {
  // Scrolls sideways on narrow screens instead of wrapping or overflowing.
  underline: "tabs tabs-border flex-nowrap overflow-x-auto",
  segmented: "inline-flex rounded-full bg-base-content/10 p-1",
};

function tabClass(variant: TabsVariant, selected: boolean) {
  if (variant === "underline") return `tab shrink-0 ${selected ? "tab-active" : ""}`;
  return `rounded-full px-3 py-1 text-xs transition-colors ${
    selected ? "bg-base-100 text-base-content shadow-sm" : "opacity-80 hover:opacity-100"
  }`;
}

export function Tabs({ tabs, value, onChange, variant = "underline", children }: TabsProps) {
  const baseId = useId();

  return (
    <div>
      <div role="tablist" className={listClass[variant]}>
        {tabs.map((tab) => {
          const selected = tab.value === value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              id={`${baseId}-tab-${tab.value}`}
              aria-selected={selected}
              aria-controls={children ? `${baseId}-panel` : undefined}
              className={tabClass(variant, selected)}
              onClick={() => onChange(tab.value)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {children && (
        <div
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={`${baseId}-tab-${value}`}
          className="pt-4"
        >
          {children}
        </div>
      )}
    </div>
  );
}
