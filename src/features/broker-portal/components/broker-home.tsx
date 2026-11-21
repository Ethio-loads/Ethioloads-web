"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight, Clock, MessageSquareQuote, PackageCheck, Store, Truck } from "lucide-react";
import { EmptyState } from "@/components/data-display/empty-state";
import { ListItem } from "@/components/data-display/list-item";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { Card } from "@/components/ui/card";
import { LoadDetail } from "@/features/loads/components/load-detail";
import { useLoads } from "@/features/loads/hooks";
import type { Load } from "@/features/loads/types";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatETB, formatQ } from "@/lib/format";
import { useQuotedLoads } from "../hooks";
import { CLOSED, DELIVERED, ON_THE_ROAD, departurePassed, needsTrip, negotiationState } from "../negotiation";

const LIST_LIMIT = 5;

const lane = (l: Load) => `${l.lane.originCity} → ${l.lane.destinationCity}`;
const weight = (loads: Load[]) => loads.reduce((n, l) => n + Number(l.weightQuintal), 0);

type ActionItem = { load: Load; title: ReactNode; subtitle: string; tone: "warning" | "info" };

/** A9 broker homepage: what needs doing now, built only from live API data. */
export function BrokerHome() {
  const market = useLoads("market");
  const mine = useLoads("mine");
  const quoted = useQuotedLoads();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const marketLoads = market.data?.data ?? [];
  const myLoads = mine.data?.data ?? [];
  const quotedLoads = quoted.data?.data ?? [];

  const yourTurn = quotedLoads.filter((l) => negotiationState(l) === "your_turn");
  const waiting = quotedLoads.filter((l) => negotiationState(l) === "waiting");
  const toPlace = myLoads.filter(needsTrip);
  const toPullOff = myLoads.filter(departurePassed);
  const onTheRoad = myLoads.filter((l) => ON_THE_ROAD.includes(l.status));
  const delivered = myLoads.filter((l) => DELIVERED.includes(l.status));
  const active = myLoads.filter((l) => !DELIVERED.includes(l.status) && !CLOSED.includes(l.status));

  // Most urgent first: a shipper waiting on a reply can go to another broker.
  const actions: ActionItem[] = [
    ...yourTurn.map((l) => ({
      load: l,
      title: (
        <>
          <span className="font-mono text-xs">{l.referenceNo}</span> · Shipper countered{" "}
          {formatETB(Number(l.myQuote!.amount))}
        </>
      ),
      subtitle: `${lane(l)} · reply with a counter`,
      tone: "warning" as const,
    })),
    ...toPlace.map((l) => ({
      load: l,
      title: (
        <>
          <span className="font-mono text-xs">{l.referenceNo}</span> · Booked, not on a trip yet
        </>
      ),
      subtitle: `${lane(l)} · ${formatQ(Number(l.weightQuintal))} to put on a trip`,
      tone: "info" as const,
    })),
    ...toPullOff.map((l) => ({
      load: l,
      title: (
        <>
          <span className="font-mono text-xs">{l.referenceNo}</span> · Departure date passed
        </>
      ),
      subtitle: `Trip was due ${formatDate(l.trip!.departureDate)} · you can pull it off`,
      tone: "warning" as const,
    })),
  ];

  const loading = market.isLoading || mine.isLoading || quoted.isLoading;
  const errors = [market, mine, quoted].filter((q) => q.isError);

  // The greeting and "what needs your attention" line are in the shell header.
  return (
    <div className="flex flex-col gap-5">
      {errors.map((q, i) => (
        <p key={i} role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(q.error)}
        </p>
      ))}

      {/* Most urgent first, filled in the brand color: a shipper waiting on a
          reply can go to another broker. */}
      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          highlight
          label="Your turn to reply"
          value={quoted.data ? yourTurn.length : "—"}
          icon={<MessageSquareQuote className="size-5" aria-hidden />}
          hint={`${waiting.length} waiting for the shipper`}
        />
        <StatCard
          label="Open in marketplace"
          value={market.data?.total ?? "—"}
          icon={<Store className="size-5" aria-hidden />}
          hint={`${marketLoads.filter((l) => l.status === "posted").length} without any quote`}
        />
        <StatCard
          label="Booked, needs a trip"
          value={mine.data ? toPlace.length : "—"}
          icon={<Clock className="size-5" aria-hidden />}
          hint={`${formatQ(weight(toPlace))} to place`}
        />
        <StatCard
          label="On the road"
          value={mine.data ? onTheRoad.length : "—"}
          icon={<Truck className="size-5" aria-hidden />}
          hint={`${delivered.length} delivered`}
        />
      </section>

      {/* Work on the left; the marketplace feed down the right side */}
      <div className="grid items-start gap-5 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
          <Card
            title="Needs your action"
            subtitle="Replies, loads to put on a trip, and trips that didn't leave"
          >
            {loading ? (
              <p className="text-sm text-base-content/60">Loading…</p>
            ) : actions.length === 0 ? (
              <EmptyState
                title="You're all caught up"
                description="New counters and booked loads will show up here."
                icon={<PackageCheck className="size-6 text-success" aria-hidden />}
              />
            ) : (
              <ul className="flex flex-col gap-2">
                {actions.map((a) => (
                  <li key={`${a.load.id}-${a.tone}`}>
                    <ListItem
                      title={a.title}
                      subtitle={a.subtitle}
                      icon={
                        <span className={`size-2.5 rounded-full ${a.tone === "warning" ? "bg-warning" : "bg-info"}`} />
                      }
                      onClick={() => setSelectedId(a.load.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>
  
          <Card title="My active loads" subtitle="Won loads, from booked to delivered" actions={<SeeAll href="/broker/loads" />}>
            {mine.isLoading ? (
              <p className="text-sm text-base-content/60">Loading…</p>
            ) : active.length === 0 ? (
              <p className="text-sm text-base-content/50">
                No active loads. Win one in the <Link href="/broker/marketplace" className="link">marketplace</Link>.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {active.slice(0, LIST_LIMIT).map((l) => (
                  <li key={l.id}>
                    <ListItem
                      title={lane(l)}
                      subtitle={`${l.referenceNo} · ${l.trip?.truckPlate ? `Truck ${l.trip.truckPlate}` : "Not on a trip"}`}
                      trailing={<StatusBadge status={l.status} />}
                      onClick={() => setSelectedId(l.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card
          className="lg:col-span-4"
          title="New in marketplace"
          actions={<SeeAll href="/broker/marketplace" />}
        >
          {market.isLoading ? (
            <p className="text-sm text-base-content/60">Loading…</p>
          ) : marketLoads.length === 0 ? (
            <p className="text-sm text-base-content/50">No loads open for quotes right now.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {marketLoads.slice(0, LIST_LIMIT).map((l) => (
                <li key={l.id}>
                  <ListItem
                    title={lane(l)}
                    subtitle={`${l.referenceNo} · ${l.cargoDescription} · ${formatQ(Number(l.weightQuintal))}`}
                    onClick={() => setSelectedId(l.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <LoadDetail loadId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  );
}

function SeeAll({ href }: { href: string }) {
  return (
    <Link href={href} className="btn btn-sm rounded-full">
      See all
      <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}
