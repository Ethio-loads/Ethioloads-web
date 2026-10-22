import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { sampleLaneCapacity } from "../sample-data";

const qty = new Intl.NumberFormat("en-ET");

// Nearly-full lanes are worth a look: leftover space may be hard to sell before departure.
function fillColor(percent: number) {
  if (percent >= 90) return { bar: "progress-warning", text: "text-warning" };
  if (percent >= 80) return { bar: "progress-success", text: "text-success" };
  return { bar: "progress-info", text: "text-info" };
}

export function LaneCapacity() {
  return (
    <Card
      title="Lane capacity & consolidation"
      subtitle="Remaining capacity = total trip capacity (q) − consolidated load weight (q)"
      actions={
        <Link href="/trips" className="btn btn-sm btn-ghost">
          View trips
        </Link>
      }
    >
      <ul className="grid gap-4 md:grid-cols-3">
        {sampleLaneCapacity.map((lane) => {
          const percent = Math.round((lane.allocatedQ / lane.capacityQ) * 100);
          const color = fillColor(percent);
          return (
            <li key={lane.id} className="rounded-box bg-base-200 p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-medium">
                  {lane.origin}
                  <ArrowLeftRight className="size-3.5 opacity-50" aria-label="to" />
                  {lane.destination}
                </p>
                <span className="badge badge-ghost badge-sm shrink-0">{lane.tag}</span>
              </div>
              <p className="mt-1 text-xs text-base-content/60">{lane.description}</p>

              <div className="mt-4 flex items-baseline justify-between text-sm">
                <span className="font-medium">
                  {qty.format(lane.allocatedQ)} / {qty.format(lane.capacityQ)} q
                </span>
                <span className={`text-xs font-medium ${color.text}`}>{percent}% filled</span>
              </div>
              <progress
                className={`progress mt-2 ${color.bar}`}
                value={lane.allocatedQ}
                max={lane.capacityQ}
                aria-label={`${lane.origin} to ${lane.destination}: ${percent}% filled`}
              />
              <p className="mt-3 flex justify-between text-xs text-base-content/60">
                Residual space
                <span className="font-medium text-base-content">
                  {qty.format(lane.capacityQ - lane.allocatedQ)} q left
                </span>
              </p>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
