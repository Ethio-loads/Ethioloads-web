"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useOpenTripsOnLane } from "@/features/trips/hooks";
import { addisToday, dayOf } from "@/features/trips/schemas";
import { StatusBadge } from "@/components/data-display/status-badge";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentUser } from "@/features/auth/session";
import type { Load } from "@/features/loads/types";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatDateTime, formatETB, formatQ } from "@/lib/format";
import { groupQuoteChains } from "../chains";
import { useAcceptQuote, useCounterQuote, useCreateQuote, useLoadQuotes } from "../hooks";
import type { Quote, QuoteChain } from "../types";

// The backend decides who may counter or accept; these only choose which
// buttons to show. If the backend refuses (e.g. 409 after someone else acted),
// the panel shows its message and refetches.
const SHIPPER_SIDE_ROLES = new Set(["admin", "agent", "shipper"]);

const birr = (amount: string) => formatETB(Number(amount));

type QuotesPanelProps = {
  load: Load;
  /**
   * Opens the accept confirmation. The parent renders <AcceptQuoteDialog>
   * OUTSIDE its own modal: a dialog nested inside another dialog would bubble
   * its React `close` event to the outer dialog and close it too.
   */
  onAccept: (chain: QuoteChain) => void;
};

export function QuotesPanel({ load, onAccept }: QuotesPanelProps) {
  const user = useCurrentUser();
  const { data: quotes, isLoading, isError, error } = useLoadQuotes(load.id);
  const chains = useMemo(() => groupQuoteChains(quotes ?? []), [quotes]);

  const role = user?.role;
  const isBroker = role === "broker";
  const isShipperSide = role !== undefined && SHIPPER_SIDE_ROLES.has(role);
  // Open for quotes: no broker has won it yet (mirrors the backend rule).
  const isOpen = (load.status === "posted" || load.status === "quoted") && !load.broker;

  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h4 className="text-sm font-medium">{isBroker ? "Your quote" : "Quotes"}</h4>
        {!isOpen && chains.length > 0 && (
          <span className="text-xs text-base-content/50">Closed — the load has a broker</span>
        )}
      </div>

      {isLoading && <p className="text-sm text-base-content/60">Loading quotes…</p>}
      {isError && (
        <p role="alert" className="alert alert-error alert-soft">
          {getErrorMessage(error)}
        </p>
      )}

      {quotes && chains.length === 0 && (
        <>
          <p className="text-sm text-base-content/50">
            {isOpen ? "No quotes yet." : "No quotes on this load."}
          </p>
          {isBroker && isOpen && <NewQuoteForm load={load} />}
        </>
      )}

      {chains.length > 0 && (
        <ul className="flex flex-col gap-3">
          {chains.map((chain) => (
            <li key={chain.brokerId}>
              <ChainCard
                chain={chain}
                load={load}
                isOpen={isOpen}
                isBroker={isBroker}
                isShipperSide={isShipperSide}
                onAccept={() => onAccept(chain)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type ChainCardProps = {
  chain: QuoteChain;
  load: Load;
  isOpen: boolean;
  isBroker: boolean;
  isShipperSide: boolean;
  onAccept: () => void;
};

function ChainCard({ chain, load, isOpen, isBroker, isShipperSide, onAccept }: ChainCardProps) {
  const [countering, setCountering] = useState(false);
  const { latest } = chain;
  const live = isOpen && latest.status === "offered";
  const brokersTurn = latest.direction === "shipper_to_broker";
  const canCounter = live && (brokersTurn ? isBroker : isShipperSide);
  const canAccept = live && !brokersTurn && isShipperSide;

  return (
    <div className="rounded-box border border-base-300 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">{isBroker ? "Your negotiation" : (chain.broker?.name ?? "Broker")}</span>
        {chain.broker?.phone && <span className="text-xs text-base-content/50">{chain.broker.phone}</span>}
      </div>

      <ol className="flex flex-col gap-1">
        {chain.quotes.map((quote) => (
          <QuoteRow key={quote.id} quote={quote} isBroker={isBroker} />
        ))}
      </ol>

      {live && (
        <div className="mt-3 flex flex-col gap-2">
          {!canCounter && !canAccept && (
            <p className="text-xs text-base-content/50">
              Waiting for the {brokersTurn ? "broker" : "shipper"} to respond.
            </p>
          )}
          {(canCounter || canAccept) && !countering && (
            <div className="flex flex-wrap gap-2">
              {canAccept && (
                <Button size="sm" onClick={onAccept}>
                  Accept {birr(latest.amount)}
                </Button>
              )}
              {canCounter && (
                <Button size="sm" variant="ghost" onClick={() => setCountering(true)}>
                  Counter
                </Button>
              )}
            </div>
          )}
          {countering && (
            <CounterForm
              load={load}
              quote={latest}
              isBroker={isBroker}
              onDone={() => setCountering(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}

function QuoteRow({ quote, isBroker }: { quote: Quote; isBroker: boolean }) {
  const fromBroker = quote.direction === "broker_to_shipper";
  const who = fromBroker
    ? isBroker
      ? "You offered"
      : "Broker offered"
    : quote.createdBy === "shipper"
      ? "Shipper countered"
      : `Shipper countered (by ${quote.createdBy})`;

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="min-w-28 font-mono font-medium">{birr(quote.amount)}</span>
      <span className="text-base-content/70">{who}</span>
      <StatusBadge status={quote.status} />
      <span className="text-xs text-base-content/50">{formatDateTime(quote.createdAt)}</span>
    </li>
  );
}

// ── Forms ─────────────────────────────────────────────────────────

/** Same limits as the backend: positive, ≤ 10 digits, ≤ 2 decimals. */
function amountError(value: string): string | null {
  const v = value.trim();
  if (!v) return "Enter an amount";
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(v) || Number(v) <= 0) {
    return "Enter a positive amount with at most 2 decimals";
  }
  return null;
}

type AmountFormProps = {
  label: string;
  submitLabel: string;
  pending: boolean;
  onSubmit: (amount: string) => void;
  onCancel?: () => void;
  /** Shown under the input; gets the amount typed so far */
  hint?: (amount: string) => ReactNode;
};

function AmountForm({ label, submitLabel, pending, onSubmit, onCancel, hint }: AmountFormProps) {
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const error = amountError(value);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (!error) onSubmit(value.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-start gap-2" noValidate>
      <label className="flex min-w-40 flex-1 flex-col gap-1">
        <span className="text-xs text-base-content/60">{label}</span>
        <Input
          inputMode="decimal"
          placeholder="ETB"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          invalid={touched && error !== null}
          disabled={pending}
          autoFocus
        />
        {touched && error && <span className="text-xs text-error">{error}</span>}
        {hint?.(value.trim())}
      </label>
      <div className="flex gap-2 pt-5">
        <Button size="sm" type="submit" loading={pending}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button size="sm" variant="ghost" onClick={onCancel} disabled={pending}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

/**
 * Option C guardrail: a broker may quote a shipper before lining up a truck,
 * so show what trucks on this lane cost right now — the cheapest open trip
 * with room for the whole load, at its posted rate — and the margin at the
 * amount typed. Display only; nothing is reserved.
 */
function TruckCostHint({ load, amount }: { load: Pick<Load, "weightQuintal" | "lane">; amount: string }) {
  const trips = useOpenTripsOnLane(load.lane.id);
  const weight = Number(load.weightQuintal);
  const cheapest = (trips.data ?? [])
    .filter((t) => Number(t.capacity.remaining) >= weight && dayOf(t.departureDate) >= addisToday())
    .sort((a, b) => Number(a.ratePerQuintal) - Number(b.ratePerQuintal))[0];

  if (trips.isLoading) return <span className="text-xs text-base-content/50">Checking trucks on this lane…</span>;
  if (!cheapest) {
    return (
      <span className="text-xs text-warning">
        No open truck on this lane has {formatQ(weight)} free right now. You would need to find one after winning.
      </span>
    );
  }
  const cost = Number(cheapest.ratePerQuintal) * weight;
  const margin = amountError(amount) === null ? Number(amount) - cost : null;
  return (
    <span className="text-xs text-base-content/60 tabular-nums">
      Cheapest truck with space: {formatETB(Number(cheapest.ratePerQuintal))} / q (trip #{cheapest.id}, departs{" "}
      {formatDate(cheapest.departureDate)}) = {formatETB(cost)}
      {margin !== null && (
        <span className={margin < 0 ? "font-medium text-error" : ""}>
          {" "}
          · margin {formatETB(margin)}
          {margin < 0 && " — below the truck cost"}
        </span>
      )}
    </span>
  );
}

const truckCostHint = (load: Pick<Load, "weightQuintal" | "lane">) =>
  function TruckCostHintFor(amount: string) {
    return <TruckCostHint load={load} amount={amount} />;
  };

function CounterForm({
  load,
  quote,
  isBroker,
  onDone,
}: {
  load: Load;
  quote: Quote;
  isBroker: boolean;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const counter = useCounterQuote(load.id);
  const hint = isBroker ? truckCostHint(load) : undefined;

  return (
    <AmountForm
      label={`Counter ${birr(quote.amount)} with`}
      submitLabel="Send counter"
      pending={counter.isPending}
      onCancel={onDone}
      hint={hint}
      onSubmit={(amount) =>
        counter.mutate(
          { quoteId: quote.id, amount },
          {
            onSuccess: () => {
              toast(`Counter of ${birr(amount)} sent`, "success");
              onDone();
            },
            onError: (err) => toast(getErrorMessage(err), "error"),
          },
        )
      }
    />
  );
}

function NewQuoteForm({ load }: { load: Load }) {
  const { toast } = useToast();
  const create = useCreateQuote(load.id);
  const hint = truckCostHint(load);

  return (
    <div className="mt-3">
      <AmountForm
        label="Your price for this load"
        submitLabel="Submit quote"
        pending={create.isPending}
        hint={hint}
        onSubmit={(amount) =>
          create.mutate(
            { amount },
            {
              onSuccess: () => toast(`Quote of ${birr(amount)} submitted`, "success"),
              onError: (err) => toast(getErrorMessage(err), "error"),
            },
          )
        }
      />
    </div>
  );
}

// ── Accept (A3) ───────────────────────────────────────────────────

/** A3 confirmation. Render it outside any other Modal (see QuotesPanelProps). */
export function AcceptQuoteDialog({
  loadId,
  chain,
  onClose,
}: {
  loadId: string;
  chain: QuoteChain | null;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const accept = useAcceptQuote(loadId);
  const brokerName = chain?.broker?.name ?? "this broker";

  function confirm() {
    if (!chain) return;
    // The backend does the whole accept in one transaction; we only ask.
    accept.mutate(chain.latest.id, {
      onSuccess: () => {
        toast(`Quote accepted — load booked to ${brokerName}`, "success");
        onClose();
      },
      onError: (err) => {
        toast(getErrorMessage(err), "error");
        onClose();
      },
    });
  }

  return (
    <ConfirmDialog
      open={chain !== null}
      onClose={onClose}
      onConfirm={confirm}
      loading={accept.isPending}
      title={chain && `Accept ${birr(chain.latest.amount)} from ${brokerName}?`}
      message={
        <p className="text-sm">
          The load will be booked to {brokerName} at {chain && birr(chain.latest.amount)}, and every
          other open quote on it will be rejected. This cannot be undone.
        </p>
      }
      confirmLabel="Accept quote"
    />
  );
}
