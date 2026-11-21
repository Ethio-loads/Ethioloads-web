import { StatusBadge } from "@/components/data-display/status-badge";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import type { ActivityEvent } from "../types";

/** "just now", "12 min ago", "3 h ago", then the date and time. */
function timeAgo(iso: string, now: number) {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`;
  return formatDateTime(iso);
}

export function RecentActivity({ events, now }: { events: ActivityEvent[]; now: number }) {
  return (
    <Card title="Recent activity" subtitle="Latest load status changes">
      {events.length === 0 ? (
        <p className="rounded-box bg-base-200 px-4 py-4 text-sm text-base-content/60">
          No status changes yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {events.map((event) => (
            <li key={event.id} className="rounded-box bg-base-200 px-4 py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="font-mono text-xs font-medium">{event.load.referenceNo}</span>
                  <StatusBadge status={event.status} />
                </span>
                <time dateTime={event.at} className="shrink-0 text-xs text-base-content/60">
                  {timeAgo(event.at, now)}
                </time>
              </div>
              <p className="mt-1 text-xs text-base-content/60">
                by {event.changedBy}
                {event.location && ` · ${event.location}`}
                {event.note && ` · ${event.note}`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
