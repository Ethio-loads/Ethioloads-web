"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight, CalendarClock, CircleCheckBig, Gauge, PackageCheck, Truck } from "lucide-react";
import { EmptyState } from "@/components/data-display/empty-state";
import { ListItem } from "@/components/data-display/list-item";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { Card } from "@/components/ui/card";
import { useTrips } from "@/features/trips/hooks";
import { useCarrierQuotes } from "@/features/carrier-quotes/hooks";
import { addDays, addisToday, dayOf } from "@/features/trips/schemas";
import type { Trip } from "@/features/trips/types";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatNumber, formatQ } from "@/lib/format";
import {
  departurePassed,
  inStatus,
  isLoadingTrip,
  isOnTheRoad,
  isStillMoving,
  readyToDispatch,
  remaining,
  sum,
  total,
  tripLane,
  used,
} from "../trips";
import { CarrierTripDetail } from "./carrier-trip-detail";

const LIST_LIMIT = 5;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

type ActionItem = { trip: Trip; title: ReactNode; subtitle: string; tone: "warning" | "info" };

/** Carrier homepage: what to dispatch or report on now, from live API data only. */
export function CarrierHome() {
  const trips = useTrips();
  const offers = useCarrierQuotes({ status: "offered" });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const today = addisToday();
  const all = trips.data?.data ?? [];
  const loading = all.filter(isLoadingTrip);
  const moving = all.filter(isOnTheRoad);
  const completed = all.filter(inStatus("completed"));
  const departingSoon = loading.filter((t) => dayOf(t.departureDate) <= addDays(today, 2));
  const upcoming = [...loading].sort((a, b) => a.departureDate.localeCompare(b.departureDate));

  const ref = (t: Trip) => <span className="font-mono text-xs">Trip #{t.id}</span>;

  // Broker offers waiting for this carrier's answer (they expire).
  const offersByTrip = new Map<string, number>();
  for (const q of offers.data ?? []) {
    if (q.direction === "broker_to_carrier") offersByTrip.set(q.tripId, (offersByTrip.get(q.tripId) ?? 0) + 1);
  }

  // Most urgent first: broker offers (they expire), a truck that should have
  // left, then today's departures, then loads on the road waiting for an update.
  const actions: ActionItem[] = [
    ...loading
      .filter((t) => offersByTrip.has(t.id))
      .map((t) => ({
        trip: t,
        title: <>{ref(t)} · {plural(offersByTrip.get(t.id)!, "broker offer")} waiting</>,
        subtitle: `${tripLane(t)} · accept, counter or decline before they expire`,
        tone: "warning" as const,
      })),
    ...loading
      .filter((t) => departurePassed(t, today))
      .map((t) => ({
        trip: t,
        title: <>{ref(t)} · Departure date passed</>,
        subtitle: `${tripLane(t)} · due ${formatDate(t.departureDate)} · dispatch it if the truck has left`,
        tone: "warning" as const,
      })),
    ...loading
      .filter((t) => readyToDispatch(t, today) && !departurePassed(t, today))
      .map((t) => ({
        trip: t,
        title: <>{ref(t)} · Departs today</>,
        subtitle: `${tripLane(t)} · ${plural(t.allocations.length, "load")} · dispatch when the truck leaves`,
        tone: "info" as const,
      })),
    ...moving
      .filter((t) => t.allocations.some(isStillMoving))
      .map((t) => {
        const open = t.allocations.filter(isStillMoving).length;
        return {
          trip: t,
          title: <>{ref(t)} · On the road</>,
          subtitle: `${tripLane(t)} · ${plural(open, "load")} not delivered yet · update as you go`,
          tone: "info" as const,
        };
      }),
  ];

  return (
    <div className="flex flex-col gap-5">
      {trips.isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(trips.error)}
        </p>
      )}

      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          highlight
          label="Departing in 48 h"
          value={trips.data ? departingSoon.length : "—"}
          icon={<CalendarClock className="size-5" aria-hidden />}
          hint={`${plural(departingSoon.reduce((n, t) => n + t.allocations.length, 0), "load")} booked on them`}
        />
        <StatCard
          label="Space still free"
          value={trips.data ? formatNumber(sum(loading, remaining)) : "—"}
          unit="q"
          icon={<Gauge className="size-5" aria-hidden />}
          hint={
            sum(loading, total) > 0
              ? `${Math.round((sum(loading, used) / sum(loading, total)) * 100)}% of ${plural(loading.length, "loading trip")} filled`
              : "No trips loading"
          }
        />
        <StatCard
          label="On the road"
          value={trips.data ? moving.length : "—"}
          icon={<Truck className="size-5" aria-hidden />}
          hint={`${formatQ(sum(moving, used))} on board`}
        />
        <StatCard
          label="Completed"
          value={trips.data ? completed.length : "—"}
          icon={<CircleCheckBig className="size-5" aria-hidden />}
          hint="Every load delivered"
        />
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
          <Card title="Needs your action" subtitle="Trucks to dispatch and loads to report on">
            {trips.isLoading ? (
              <p className="text-sm text-base-content/60">Loading…</p>
            ) : actions.length === 0 ? (
              <EmptyState
                title="You're all caught up"
                description="Departures and loads on the road will show up here."
                icon={<PackageCheck className="size-6 text-success" aria-hidden />}
              />
            ) : (
              <ul className="flex flex-col gap-2">
                {actions.map((a, i) => (
                  <li key={`${a.trip.id}-${i}`}>
                    <ListItem
                      title={a.title}
                      subtitle={a.subtitle}
                      icon={
                        <span className={`size-2.5 rounded-full ${a.tone === "warning" ? "bg-warning" : "bg-info"}`} />
                      }
                      onClick={() => setSelectedId(a.trip.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Upcoming trips" subtitle="Loading now, soonest departure first" actions={<SeeAll />}>
            {trips.isLoading ? (
              <p className="text-sm text-base-content/60">Loading…</p>
            ) : upcoming.length === 0 ? (
              <p className="text-sm text-base-content/50">
                No trips loading. Post one so brokers can put loads on it.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {upcoming.slice(0, LIST_LIMIT).map((t) => (
                  <li key={t.id}>
                    <ListItem
                      title={tripLane(t)}
                      subtitle={`Departs ${formatDate(t.departureDate)} · ${t.truckPlate ?? "—"} · ${formatQ(used(t))} of ${formatQ(total(t))}`}
                      trailing={<StatusBadge status={t.status} />}
                      onClick={() => setSelectedId(t.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="lg:col-span-4" title="On the road" actions={<SeeAll />}>
          {trips.isLoading ? (
            <p className="text-sm text-base-content/60">Loading…</p>
          ) : moving.length === 0 ? (
            <p className="text-sm text-base-content/50">No trucks on the road right now.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {moving.slice(0, LIST_LIMIT).map((t) => (
                <li key={t.id}>
                  <ListItem
                    title={tripLane(t)}
                    subtitle={`Trip #${t.id} · ${t.truckPlate ?? "—"} · ${plural(t.allocations.length, "load")}`}
                    trailing={<StatusBadge status={t.status} />}
                    onClick={() => setSelectedId(t.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <CarrierTripDetail tripId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}

function SeeAll() {
  return (
    <Link href="/carrier/trips" className="btn btn-sm rounded-full">
      See all
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}
