import { ArrowDown, ArrowUp } from "lucide-react";
import type { ReactNode } from "react";

export type StatTrend = {
  /** e.g. "+12%" or "-3" */
  value: string;
  direction: "up" | "down";
  /** Whether this direction is good news (green) or bad news (red) */
  positive?: boolean;
  label?: string;
};

type StatCardProps = {
  label: string;
  value: ReactNode;
  unit?: string;
  trend?: StatTrend;
  icon?: ReactNode;
  /** Small breakdown line under the value, e.g. "12 open · 16 filling" */
  hint?: ReactNode;
  /** Filled in the theme's primary color; use for the one headline number on a page. */
  highlight?: boolean;
};

export function StatCard({ label, value, unit, trend, icon, hint, highlight = false }: StatCardProps) {
  const positive = trend?.positive ?? trend?.direction === "up";
  const TrendIcon = trend?.direction === "down" ? ArrowDown : ArrowUp;

  const surface = highlight
    ? "relative overflow-hidden bg-primary text-primary-content"
    : "bg-base-100 text-base-content";
  const muted = highlight ? "text-primary-content/75" : "text-base-content/60";
  const chip = highlight ? "bg-primary-content/15" : "bg-base-200 text-base-content/70";
  const trendPill = highlight
    ? "bg-primary-content/20 text-primary-content"
    : positive
      ? "bg-success/10 text-success"
      : "bg-error/10 text-error";

  return (
    <div className={`flex min-w-0 flex-col rounded-box px-4 py-4 sm:px-5 ${surface}`}>
      {highlight && (
        // Soft glow in the corner, echoing the brand color.
        <span
          className="pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-primary-content/10"
          aria-hidden
        />
      )}
      <div className="relative flex items-start justify-between gap-2">
        <p className={`text-sm ${muted}`}>{label}</p>
        {icon && (
          <span
            className={`flex size-8 shrink-0 items-center justify-center rounded-full ${chip} [&_svg]:size-4`}
          >
            {icon}
          </span>
        )}
      </div>
      <p className="relative mt-1 text-2xl font-semibold tracking-tight break-words sm:text-[1.75rem]">
        {value}
        {unit && <span className="ml-1 text-base font-medium">{unit}</span>}
      </p>
      {(trend || hint) && (
        <div className="relative mt-auto flex flex-col gap-1 pt-2">
          {trend && (
            <p className="flex flex-wrap items-center gap-1.5 text-xs">
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-medium ${trendPill}`}
              >
                <TrendIcon className="size-3" aria-hidden />
                {trend.value}
              </span>
              <span className={muted}>{trend.label ?? "since last week"}</span>
            </p>
          )}
          {hint && <p className={`text-xs ${muted}`}>{hint}</p>}
        </div>
      )}
    </div>
  );
}
