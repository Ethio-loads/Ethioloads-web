import Link from "next/link";
import {
  BellRing,
  CircleAlert,
  CircleCheck,
  Clock,
  Landmark,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatDate, formatETB, formatQ } from "@/lib/format";
import type { DashboardAlert } from "../types";

/** Most urgent first (the backend already orders them); the rest are counted. */
const MAX_ALERTS = 5;

type AlertKind = "overdue" | "dispatch" | "verification" | "settlement";

const kindStyle: Record<AlertKind, { icon: LucideIcon; border: string; tone: string; button: string }> = {
  overdue: { icon: CircleAlert, border: "border-error", tone: "text-error", button: "btn-error" },
  dispatch: { icon: Clock, border: "border-warning", tone: "text-warning", button: "btn-warning" },
  verification: { icon: ShieldCheck, border: "border-info", tone: "text-info", button: "btn-info" },
  settlement: { icon: Landmark, border: "border-success", tone: "text-success", button: "btn-success" },
};

type AlertView = {
  kind: AlertKind;
  tag: string;
  title: string;
  body: string;
  meta: string;
  action: { label: string; href: string };
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function toView(alert: DashboardAlert): AlertView {
  switch (alert.type) {
    case "trip_missed_departure":
      return {
        kind: "overdue",
        tag: "Overdue",
        title: `Trip #${alert.tripId} missed its departure`,
        body: `${alert.truckPlate} (${alert.carrierName}) was due on ${formatDate(alert.departureDate)} and is still ${alert.status}. Dispatch it or pull its loads off.`,
        meta: `${alert.lane.originCity} → ${alert.lane.destinationCity}`,
        action: { label: "Open trips", href: "/trips" },
      };
    case "trip_departing":
      return {
        kind: "dispatch",
        tag: "Departing",
        title: `Trip #${alert.tripId} departs ${alert.when}`,
        body: `Truck ${alert.truckPlate} still has ${formatQ(Number(alert.remainingQuintal))} free before departure.`,
        meta: `${alert.lane.originCity} → ${alert.lane.destinationCity}`,
        action: { label: "Allocate loads", href: "/trips" },
      };
    case "brokers_pending": {
      const more = alert.count - alert.names.length;
      return {
        kind: "verification",
        tag: "Brokers",
        title: `${plural(alert.count, "broker sign-up")} awaiting approval`,
        body: `${alert.names.join(", ")}${more > 0 ? ` and ${more} more` : ""}.`,
        meta: "Admin approval needed",
        action: { label: "Review brokers", href: "/brokers" },
      };
    }
    case "carrier_payouts_due":
      return {
        kind: "settlement",
        tag: "Payouts",
        title: `${plural(alert.count, "carrier payout")} unpaid`,
        body: `${formatETB(Number(alert.amount))} still owed to carriers on dispatched trips.`,
        meta: "Manual confirmation",
        action: { label: "Record payment", href: "/settlement" },
      };
    case "broker_charges_due":
      return {
        kind: "settlement",
        tag: "Charges",
        title: `${plural(alert.count, "broker charge")} open`,
        body: `${formatETB(Number(alert.amount))} to collect from brokers (cost share + platform fee).`,
        meta: "Manual confirmation",
        action: { label: "Record payment", href: "/settlement" },
      };
  }
}

/** Above this many, departing trips collapse into one summary alert. */
const MAX_DEPARTING_ALERTS = 2;

/**
 * One card per alert, except departing trips: a busy day can have many, and
 * they would push broker and settlement alerts out of view.
 */
function toViews(alerts: DashboardAlert[]): AlertView[] {
  const departing = alerts.filter((a) => a.type === "trip_departing");
  if (departing.length <= MAX_DEPARTING_ALERTS) return alerts.map(toView);

  const free = departing.reduce((sum, a) => sum + Number(a.remainingQuintal), 0);
  const today = departing.filter((a) => a.when === "today").length;
  const summary: AlertView = {
    kind: "dispatch",
    tag: "Departing",
    title: `${departing.length} trips depart within 48 h`,
    body: `${formatQ(free)} still free across them${today > 0 ? ` · ${today} leave today` : ""}.`,
    meta: "Match booked loads before departure",
    action: { label: "Allocate loads", href: "/trips" },
  };
  const views: AlertView[] = [];
  for (const alert of alerts) {
    if (alert.type !== "trip_departing") views.push(toView(alert));
    else if (alert === departing[0]) views.push(summary);
  }
  return views;
}

export function OperationalAlerts({ alerts: raw }: { alerts: DashboardAlert[] }) {
  const alerts = toViews(raw);
  const shown = alerts.slice(0, MAX_ALERTS);

  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <BellRing className="size-4 text-warning" aria-hidden />
          Operational alerts
        </span>
      }
      actions={
        alerts.length > 0 && (
          <span className="badge badge-error badge-soft badge-sm">{alerts.length} open</span>
        )
      }
    >
      {alerts.length === 0 ? (
        <p className="flex items-center gap-2 rounded-box bg-base-200 px-4 py-4 text-sm text-base-content/70">
          <CircleCheck className="size-4 text-success" aria-hidden />
          Nothing needs attention right now.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((view, index) => {
            const style = kindStyle[view.kind];
            const Icon = style.icon;
            return (
              <li key={index} className={`rounded-box border-l-4 bg-base-200 p-4 ${style.border}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    <Icon className={`size-4 shrink-0 ${style.tone}`} aria-hidden />
                    {view.title}
                  </p>
                  <span className="badge badge-ghost badge-sm shrink-0">{view.tag}</span>
                </div>
                <p className="mt-2 text-sm text-base-content/70">{view.body}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-base-content/60">{view.meta}</span>
                  <Link href={view.action.href} className={`btn btn-xs ${style.button}`}>
                    {view.action.label}
                  </Link>
                </div>
              </li>
            );
          })}
          {alerts.length > shown.length && (
            <li className="text-xs text-base-content/60">
              + {alerts.length - shown.length} more
            </li>
          )}
        </ul>
      )}
    </Card>
  );
}
