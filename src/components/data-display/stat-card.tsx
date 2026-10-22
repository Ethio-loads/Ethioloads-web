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
};

export function StatCard({ label, value, unit, trend, icon, hint }: StatCardProps) {
  const positive = trend?.positive ?? trend?.direction === "up";
  const TrendIcon = trend?.direction === "down" ? ArrowDown : ArrowUp;

  return (
    <div className="min-w-0 rounded-box bg-base-100 px-4 py-4 sm:px-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-base-content/70">{label}</p>
        {icon && <div className="text-primary">{icon}</div>}
      </div>
      <p className="mt-1 text-2xl font-semibold tracking-tight break-words sm:text-3xl">
        {value}
        {unit && <span className="ml-1 text-base font-medium">{unit}</span>}
      </p>
      {trend && (
        <p className="mt-2 flex flex-wrap items-center gap-1 text-xs">
          <span
            className={`flex items-center gap-0.5 font-medium ${positive ? "text-success" : "text-error"}`}
          >
            <TrendIcon className="size-3" aria-hidden />
            {trend.value}
          </span>
          <span className="text-base-content/50">{trend.label ?? "since last week"}</span>
        </p>
      )}
      {hint && <p className="mt-2 text-xs text-base-content/50">{hint}</p>}
    </div>
  );
}
