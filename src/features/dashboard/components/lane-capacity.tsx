import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatDate, formatNumber } from "@/lib/format";
import type { LaneCapacity as LaneCapacityRow } from "../types";

/** The card fits two rows of three lanes; the rest live on /trips. */
const MAX_LANES = 6;

const qty = formatNumber;

// Nearly-full lanes are worth a look: leftover space may be hard to sell before departure.
function fillTone(percent: number) {
  return percent >= 90
    ? { bar: "bg-warning", text: "text-warning" }
    : { bar: "bg-primary", text: "text-primary" };
}

const percentOf = (allocated: number, capacity: number) =>
  capacity > 0 ? Math.round((allocated / capacity) * 100) : 0;

type CapacityBarProps = {
  allocated: number;
  capacity: number;
  label: string;
  barClass: string;
  size?: "md" | "lg";
};

/** Filled part = allocated; hatched rest = space still free. */
function CapacityBar({ allocated, capacity, label, barClass, size = "md" }: CapacityBarProps) {
  const percent = capacity > 0 ? Math.min(100, (allocated / capacity) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={capacity}
      aria-valuenow={allocated}
      className={`overflow-hidden rounded-full bg-base-200 bg-hatch text-base-content ${size === "lg" ? "h-4" : "h-2.5"}`}
    >
      <div className={`h-full rounded-full ${barClass}`} style={{ width: `${percent}%` }} />
    </div>
  );
}

function laneNote(lane: LaneCapacityRow) {
  const parts = [
    lane.distanceKm ? `${qty(lane.distanceKm)} km` : null,
    `${lane.trips} trip${lane.trips === 1 ? "" : "s"} loading`,
    lane.nextDeparture ? `next departs ${formatDate(lane.nextDeparture)}` : "no upcoming departure",
  ];
  return parts.filter(Boolean).join(" · ");
}

export function LaneCapacity({ lanes }: { lanes: LaneCapacityRow[] }) {
  const allocated = lanes.reduce((sum, lane) => sum + Number(lane.allocatedQuintal), 0);
  const capacity = lanes.reduce((sum, lane) => sum + Number(lane.capacityQuintal), 0);
  const overall = percentOf(allocated, capacity);
  const shown = lanes.slice(0, MAX_LANES);

  return (
    <Card
      title="Lane capacity & consolidation"
      subtitle="Remaining capacity = total trip capacity (q) − consolidated load weight (q), for trips still loading"
      actions={
        <Link href="/trips" className="btn btn-sm rounded-full">
          View trips
        </Link>
      }
    >
      {lanes.length === 0 ? (
        <p className="rounded-box bg-base-200 px-4 py-6 text-center text-sm text-base-content/60">
          No trips are loading right now.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-base-content/60">
              <span className="text-2xl font-semibold tracking-tight text-base-content">
                {qty(allocated)} q
              </span>{" "}
              allocated of {qty(capacity)} q
            </p>
            <span className={`text-sm font-medium ${fillTone(overall).text}`}>{overall}% filled</span>
          </div>
          <div className="mt-3">
            <CapacityBar
              allocated={allocated}
              capacity={capacity}
              label={`All lanes: ${overall}% filled`}
              barClass={fillTone(overall).bar}
              size="lg"
            />
          </div>

          <ul className="mt-5 grid gap-3 md:grid-cols-3">
            {shown.map((lane) => {
              const laneAllocated = Number(lane.allocatedQuintal);
              const laneCapacity = Number(lane.capacityQuintal);
              const percent = percentOf(laneAllocated, laneCapacity);
              const tone = fillTone(percent);
              return (
                <li
                  key={lane.laneId}
                  className="flex flex-col rounded-box border border-base-content/10 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm font-medium">
                      {lane.originCity}
                      <ArrowLeftRight className="size-3.5 opacity-50" aria-label="to" />
                      {lane.destinationCity}
                    </p>
                    {lane.corridor && (
                      <span className="badge badge-sm shrink-0 rounded-full border-none bg-base-200">
                        {lane.corridor}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-base-content/60">{laneNote(lane)}</p>

                  <div className="mt-auto pt-3">
                    <CapacityBar
                      allocated={laneAllocated}
                      capacity={laneCapacity}
                      label={`${lane.originCity} to ${lane.destinationCity}: ${percent}% filled`}
                      barClass={tone.bar}
                    />
                  </div>
                  <p className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-xs text-base-content/60">
                    <span>
                      {qty(laneAllocated)} / {qty(laneCapacity)} q ·{" "}
                      <span className={`font-medium ${tone.text}`}>{percent}% filled</span>
                    </span>
                    <span className="font-medium text-base-content">
                      {qty(laneCapacity - laneAllocated)} q left
                    </span>
                  </p>
                </li>
              );
            })}
          </ul>
          {lanes.length > shown.length && (
            <p className="mt-3 text-xs text-base-content/60">
              Busiest {shown.length} of {lanes.length} lanes by capacity.{" "}
              <Link href="/trips" className="link">
                See all trips
              </Link>
            </p>
          )}
        </>
      )}
    </Card>
  );
}
