import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

/** Primary line with a muted second line, e.g. a name over its code. */
export function TwoLine({ primary, secondary }: { primary: ReactNode; secondary?: ReactNode }) {
  return (
    <div>
      <p className="font-medium">{primary}</p>
      {secondary && <p className="text-xs text-base-content/50">{secondary}</p>}
    </div>
  );
}

/** "Origin → Destination" with an optional note under it. */
export function RouteLabel({
  origin,
  destination,
  note,
}: {
  origin: string;
  destination: string;
  note?: ReactNode;
}) {
  return (
    <div>
      <p className="flex flex-wrap items-center gap-1">
        {origin}
        <ArrowRight className="size-3 opacity-50" aria-label="to" />
        {destination}
      </p>
      {note && <p className="text-xs text-base-content/50">{note}</p>}
    </div>
  );
}

/** Label / value pair for detail views. */
export function DetailItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-base-content/50">{label}</dt>
      <dd className="mt-0.5 text-sm">{children}</dd>
    </div>
  );
}

/** Capacity bar: allocated vs. capacity, coloured as the trip fills. */
export function FillBar({ value, max, label }: { value: number; max: number; label: string }) {
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;
  const color =
    percent >= 100 ? "progress-warning" : percent >= 60 ? "progress-success" : "progress-info";
  return (
    <div className="min-w-28">
      <div className="flex justify-between text-xs">
        <span>
          {value} / {max} q
        </span>
        <span className="text-base-content/50">{percent}%</span>
      </div>
      <progress className={`progress mt-1 ${color}`} value={value} max={max} aria-label={label} />
    </div>
  );
}
