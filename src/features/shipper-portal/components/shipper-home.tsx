"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CircleCheckBig, MessageSquareQuote, PackageCheck, Store, Truck } from "lucide-react";
import { EmptyState } from "@/components/data-display/empty-state";
import { ListItem } from "@/components/data-display/list-item";
import { StatCard } from "@/components/data-display/stat-card";
import { StatusBadge } from "@/components/data-display/status-badge";
import { Card } from "@/components/ui/card";
import { LoadDetail } from "@/features/loads/components/load-detail";
import type { Load } from "@/features/loads/types";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatETB, formatQ } from "@/lib/format";
import { useShipperOffers } from "../hooks";
import { BOOKED, CLOSED, DELIVERED, ON_THE_ROAD } from "../offers";

const LIST_LIMIT = 5;

const lane = (l: Load) => `${l.lane.originCity} → ${l.lane.destinationCity}`;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Shipper homepage: offers to answer and where each load is, from live API data only. */
export function ShipperHome() {
  const { loads, offers, offersLoading, quoteError } = useShipperOffers();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const all = loads.data?.data ?? [];
  const yourTurn = offers.filter((o) => o.state === "your_turn");
  const offersToAnswer = yourTurn.reduce((n, o) => n + o.toAnswer.length, 0);
  const noQuotes = offers.filter((o) => o.state === "no_quotes");
  const booked = all.filter((l) => BOOKED.includes(l.status));
  const onTheRoad = all.filter((l) => ON_THE_ROAD.includes(l.status));
  const delivered = all.filter((l) => DELIVERED.includes(l.status));
  // Booked or moving: a broker has it. Open loads are covered by the offers card.
  const inProgress = all.filter((l) => BOOKED.includes(l.status) || ON_THE_ROAD.includes(l.status));
  const hasAny = all.some((l) => !CLOSED.includes(l.status));

  const error = loads.error ?? quoteError;

  // The greeting and description line are in the shell header.
  return (
    <div className="flex flex-col gap-5">
      {error && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      <section aria-label="Summary" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          highlight
          label="Offers to answer"
          value={offersLoading ? "—" : offersToAnswer}
          icon={<MessageSquareQuote className="size-5" aria-hidden />}
          hint={`on ${plural(yourTurn.length, "load")}`}
        />
        <StatCard
          label="Open for quotes"
          value={loads.data ? offers.length : "—"}
          icon={<Store className="size-5" aria-hidden />}
          hint={`${noQuotes.length} without any quote`}
        />
        <StatCard
          label="Booked"
          value={loads.data ? booked.length : "—"}
          icon={<CircleCheckBig className="size-5" aria-hidden />}
          hint={`${booked.filter((l) => l.trip).length} on a truck`}
        />
        <StatCard
          label="On the road"
          value={loads.data ? onTheRoad.length : "—"}
          icon={<Truck className="size-5" aria-hidden />}
          hint={`${delivered.length} delivered`}
        />
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
          <Card
            title="Needs your decision"
            subtitle="Brokers waiting on you. Accept an offer to book the load, or counter."
            actions={<SeeAll href="/shipper/quotes" />}
          >
            {offersLoading ? (
              <p className="text-sm text-base-content/60">Loading…</p>
            ) : yourTurn.length === 0 ? (
              <EmptyState
                title="You're all caught up"
                description={
                  hasAny ? "New offers from brokers will show up here." : "Post a load and brokers will send you offers."
                }
                icon={<PackageCheck className="size-6 text-success" aria-hidden />}
              />
            ) : (
              <ul className="flex flex-col gap-2">
                {yourTurn.map((o) => (
                  <li key={o.load.id}>
                    <ListItem
                      title={
                        <>
                          <span className="font-mono text-xs">{o.load.referenceNo}</span> ·{" "}
                          {plural(o.toAnswer.length, "offer")}
                          {o.best && <>, best {formatETB(Number(o.best.amount))}</>}
                        </>
                      }
                      subtitle={`${lane(o.load)} · ${formatQ(Number(o.load.weightQuintal))}`}
                      icon={<span className="size-2.5 rounded-full bg-warning" />}
                      onClick={() => setSelectedId(o.load.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card
            title="In progress"
            subtitle="Booked with a broker, until delivery"
            actions={<SeeAll href="/shipper/loads" />}
          >
            {loads.isLoading ? (
              <p className="text-sm text-base-content/60">Loading…</p>
            ) : inProgress.length === 0 ? (
              <p className="text-sm text-base-content/50">No booked loads right now.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {inProgress.slice(0, LIST_LIMIT).map((l) => (
                  <li key={l.id}>
                    <ListItem
                      title={lane(l)}
                      subtitle={[
                        l.referenceNo,
                        l.broker?.name,
                        l.trip ? `departs ${formatDate(l.trip.departureDate)}` : "not on a truck yet",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      trailing={<StatusBadge status={l.status} />}
                      onClick={() => setSelectedId(l.id)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="lg:col-span-4" title="Recently delivered" actions={<SeeAll href="/shipper/loads" />}>
          {loads.isLoading ? (
            <p className="text-sm text-base-content/60">Loading…</p>
          ) : delivered.length === 0 ? (
            <p className="text-sm text-base-content/50">Nothing delivered yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {delivered.slice(0, LIST_LIMIT).map((l) => (
                <li key={l.id}>
                  <ListItem
                    title={lane(l)}
                    subtitle={`${l.referenceNo}${l.sellRate ? ` · ${formatETB(Number(l.sellRate))}` : ""}`}
                    trailing={<StatusBadge status={l.status} />}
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
