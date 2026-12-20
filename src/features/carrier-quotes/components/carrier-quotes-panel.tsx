"use client";

import { useMemo, useState, type FormEvent } from "react";
import { StatusBadge } from "@/components/data-display/status-badge";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentUser } from "@/features/auth/session";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatDateTime, formatETB, formatQ } from "@/lib/format";
import {
  groupCarrierQuoteChains,
  useAcceptCarrierQuote,
  useCarrierQuotes,
  useCounterCarrierQuote,
  useRejectCarrierQuote,
} from "../hooks";
import type { CarrierQuote, CarrierQuoteChain, CarrierQuotesParams } from "../types";

// The backend decides who may act and re-checks everything (turn, capacity,
// expiry); these rules only choose which buttons to show.

type Side = "broker" | "carrier";

const birr = (v: string | number) => formatETB(Number(v));
const perQ = (v: string) => `${birr(v)} / q`;
const turnOf = (q: CarrierQuote): Side => (q.direction === "broker_to_carrier" ? "carrier" : "broker");

type CarrierQuotesPanelProps = {
  /** { loadId } for the broker's load view, { tripId } for the carrier's trip view */
  params: CarrierQuotesParams;
  title?: string;
  /** Broker view: the shipper's agreed price, to show the margin at each rate */
  sellRate?: string | null;
  /** Shown when there are no negotiations */
  emptyMessage?: string;
};

export function CarrierQuotesPanel({ params, title = "Truck offers", sellRate, emptyMessage }: CarrierQuotesPanelProps) {
  const user = useCurrentUser();
  // Staff answer for the carrier side (same rule as the backend).
  const side: Side = user?.role === "broker" ? "broker" : "carrier";
  const { data, isLoading, isError, error } = useCarrierQuotes(params);
  const chains = useMemo(() => groupCarrierQuoteChains(data ?? []).reverse(), [data]);
  // A broker looking at one truck tells their chains apart by load, not by trip.
  const byTrip = side === "broker" && !!params.tripId;

  if (!isLoading && !isError && chains.length === 0 && !emptyMessage) return null;

  return (
    <section>
      <h4 className="mb-2 text-sm font-medium">{title}</h4>
      {isLoading && <p className="text-sm text-base-content/60">Loading offers…</p>}
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}
      {!isLoading && chains.length === 0 && emptyMessage && (
        <p className="text-sm text-base-content/50">{emptyMessage}</p>
      )}
      {chains.length > 0 && (
        <ul className="flex flex-col gap-3">
          {chains.map((chain) => (
            <li key={chain.key}>
              <ChainCard chain={chain} side={side} sellRate={sellRate} byTrip={byTrip} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type ChainCardProps = { chain: CarrierQuoteChain; side: Side; sellRate?: string | null; byTrip: boolean };

function ChainCard({ chain, side, sellRate, byTrip }: ChainCardProps) {
  const { latest } = chain;
  const live = latest.status === "offered";
  const myTurn = live && turnOf(latest) === side;

  return (
    <div className="rounded-box border border-base-300 p-3">
      <ChainHeader quote={latest} side={side} byTrip={byTrip} />

      <ol className="mt-2 flex flex-col gap-1">
        {chain.quotes.map((q) => (
          <QuoteRow key={q.id} quote={q} side={side} sellRate={sellRate} />
        ))}
      </ol>

      {live && (
        <div className="mt-3">
          <p className="mb-2 text-xs text-base-content/50">
            {myTurn ? "Your move" : `Waiting for the ${turnOf(latest)}`} · offer expires{" "}
            {formatDateTime(latest.expiresAt)}
          </p>
          <ChainActions quote={latest} myTurn={myTurn} side={side} />
        </div>
      )}
    </div>
  );
}

function ChainHeader({ quote, side, byTrip }: { quote: CarrierQuote; side: Side; byTrip: boolean }) {
  if (byTrip) {
    // Inside the broker's trip view: the truck is already on screen.
    return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">
          <span className="font-mono">{quote.load.referenceNo}</span> · {quote.load.cargoDescription} ·{" "}
          {formatQ(Number(quote.load.weightQuintal))}
        </span>
        <span className="text-xs text-base-content/50">Posted rate {perQ(quote.trip.ratePerQuintal)}</span>
      </div>
    );
  }
  if (side === "broker") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">
          Trip <span className="font-mono">#{quote.trip.id}</span> · departs {formatDate(quote.trip.departureDate)}
          {quote.trip.truckType && ` · ${quote.trip.truckType}`}
        </span>
        <span className="text-xs text-base-content/50">Posted rate {perQ(quote.trip.ratePerQuintal)}</span>
        {quote.carrier && (
          <span className="basis-full text-xs text-base-content/60">
            {quote.carrier.name}
            {quote.trip.truckPlate && <span className="font-mono"> · {quote.trip.truckPlate}</span>}
            {quote.carrier.phone && (
              <>
                {" · "}
                <a className="link" href={`tel:${quote.carrier.phone}`}>
                  {quote.carrier.phone}
                </a>
              </>
            )}
          </span>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm font-medium">
        <span className="font-mono">{quote.load.referenceNo}</span> · {quote.load.cargoDescription} ·{" "}
        {formatQ(Number(quote.load.weightQuintal))}
      </span>
      <span className="text-xs text-base-content/50">
        {quote.broker?.name ?? "Broker"}
        {quote.carrier && ` → ${quote.carrier.name}`} · trip #{quote.trip.id}
        {quote.trip.truckPlate && ` · ${quote.trip.truckPlate}`}
      </span>
    </div>
  );
}

function QuoteRow({ quote, side, sellRate }: { quote: CarrierQuote; side: Side; sellRate?: string | null }) {
  const fromBroker = quote.direction === "broker_to_carrier";
  const mine = (fromBroker ? "broker" : "carrier") === side;
  const instant = quote.status === "accepted" && quote.parentQuoteId === null && fromBroker &&
    quote.ratePerQuintal === quote.trip.ratePerQuintal;
  const who = mine ? "You offered" : fromBroker ? "Broker offered" : "Carrier countered";
  const margin = sellRate ? Number(sellRate) - Number(quote.total) : null;

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="min-w-28 font-mono font-medium">{perQ(quote.ratePerQuintal)}</span>
      <span className="text-base-content/60 tabular-nums">= {birr(quote.total)}</span>
      <span className="text-base-content/70">{instant ? "Booked at posted rate" : who}</span>
      <StatusBadge status={quote.status} />
      {margin !== null && (
        <span className={`text-xs tabular-nums ${margin < 0 ? "text-error" : "text-base-content/50"}`}>
          margin {birr(margin)}
        </span>
      )}
      <span className="text-xs text-base-content/50">{formatDateTime(quote.createdAt)}</span>
    </li>
  );
}

function ChainActions({ quote, myTurn, side }: { quote: CarrierQuote; myTurn: boolean; side: Side }) {
  const { toast } = useToast();
  const [mode, setMode] = useState<"idle" | "confirm" | "counter">("idle");
  const accept = useAcceptCarrierQuote();
  const reject = useRejectCarrierQuote();
  const ids = { tripId: quote.tripId, quoteId: quote.id };
  const busy = accept.isPending || reject.isPending;

  if (mode === "counter") {
    return <CounterForm quote={quote} side={side} onDone={() => setMode("idle")} />;
  }

  if (mode === "confirm") {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-box bg-base-200 p-2 text-sm">
        <span className="flex-1">
          Accept {perQ(quote.ratePerQuintal)} ({birr(quote.total)})? {quote.load.referenceNo} goes on trip #
          {quote.tripId} at this rate, and its other truck offers close.
        </span>
        <Button size="sm" variant="ghost" onClick={() => setMode("idle")} disabled={busy}>
          Back
        </Button>
        <Button
          size="sm"
          loading={accept.isPending}
          onClick={() =>
            accept.mutate(ids, {
              onSuccess: () => toast(`${quote.load.referenceNo} is on trip #${quote.tripId}`, "success"),
              onError: (err) => toast(getErrorMessage(err), "error"),
              onSettled: () => setMode("idle"),
            })
          }
        >
          Confirm
        </Button>
      </div>
    );
  }

  const decline = () =>
    reject.mutate(ids, {
      onSuccess: () => toast(myTurn ? "Offer declined" : "Offer withdrawn", "success"),
      onError: (err) => toast(getErrorMessage(err), "error"),
    });

  return (
    <div className="flex flex-wrap gap-2">
      {myTurn && (
        <>
          <Button size="sm" onClick={() => setMode("confirm")} disabled={busy}>
            Accept {perQ(quote.ratePerQuintal)}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setMode("counter")} disabled={busy}>
            Counter
          </Button>
        </>
      )}
      <Button size="sm" variant="ghost" onClick={decline} loading={reject.isPending} disabled={busy}>
        {myTurn ? "Decline" : "Withdraw offer"}
      </Button>
    </div>
  );
}

/** Same limits as the backend: positive, ≤ 8 digits, ≤ 2 decimals. */
export function rateError(value: string): string | null {
  const v = value.trim();
  if (!v) return "Enter a rate";
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(v) || Number(v) <= 0) {
    return "Enter a positive rate with at most 2 decimals";
  }
  return null;
}

function CounterForm({ quote, side, onDone }: { quote: CarrierQuote; side: Side; onDone: () => void }) {
  const { toast } = useToast();
  const counter = useCounterCarrierQuote();
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const error = rateError(value);
  const weight = Number(quote.load.weightQuintal);

  function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (error) return;
    counter.mutate(
      { tripId: quote.tripId, quoteId: quote.id, ratePerQuintal: value.trim() },
      {
        onSuccess: () => {
          toast(`Counter of ${perQ(value.trim())} sent`, "success");
          onDone();
        },
        onError: (err) => toast(getErrorMessage(err), "error"),
      },
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-start gap-2" noValidate>
      <label className="flex min-w-40 flex-1 flex-col gap-1">
        <span className="text-xs text-base-content/60">
          Counter {perQ(quote.ratePerQuintal)} with ({side === "broker" ? "lower" : "higher"}, per quintal)
        </span>
        <Input
          inputMode="decimal"
          placeholder="ETB / q"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          invalid={touched && error !== null}
          disabled={counter.isPending}
          autoFocus
        />
        {touched && error ? (
          <span className="text-xs text-error">{error}</span>
        ) : (
          !error && <span className="text-xs text-base-content/50">= {birr(Number(value) * weight)} for this load</span>
        )}
      </label>
      <div className="flex gap-2 pt-5">
        <Button size="sm" type="submit" loading={counter.isPending}>
          Send counter
        </Button>
        <Button size="sm" variant="ghost" onClick={onDone} disabled={counter.isPending}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
