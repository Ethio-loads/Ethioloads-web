"use client";

import { StatusBadge } from "@/components/data-display/status-badge";
import { DetailItem, RouteLabel } from "@/components/data-display/table-cells";
import { Modal } from "@/components/feedback/modal";
import { getErrorMessage } from "@/lib/api-client";
import { formatDate, formatDateTime, formatETB, formatQ } from "@/lib/format";
import { useState } from "react";
import type { User } from "@/features/auth/types";
import { AcceptQuoteDialog, QuotesPanel } from "@/features/quotes/components/quotes-panel";
import type { QuoteChain } from "@/features/quotes/types";
import {
  AllocateLoadModal,
  type AllocatableLoad,
} from "@/features/trips/components/allocate-load-modal";
import { PullOffDialog, type PullOffTarget } from "@/features/trips/components/pull-off-dialog";
import { addisToday, dayOf } from "@/features/trips/schemas";
import { Tabs } from "@/components/layout/tabs";
import { hasRole, useCurrentUser } from "@/features/auth/session";
import { CommsPanel } from "@/features/comms/components/comms-panel";
import { CarrierQuotesPanel } from "@/features/carrier-quotes/components/carrier-quotes-panel";
import { Button } from "@/components/ui/button";
import { useLoad } from "../hooks";
import type { Load } from "../types";
import { UpdateStatusModal } from "./update-status-modal";

const STAFF_ROLES = new Set(["admin", "agent", "dispatcher"]);
// These mirror the backend rules only to decide which buttons to show; the
// backend re-checks everything.
const ALLOCATABLE_STATUSES = new Set(["posted", "quoted", "booked"]);
const PULLABLE_TRIP_STATUSES = new Set(["open", "filling", "full"]);

type TripActions = {
  /** null when this user can't allocate this load */
  allocate: (() => void) | null;
  /** null when there is nothing to pull off; disabledReason set when not yet allowed */
  pullOff: { onClick: () => void; disabledReason?: string } | null;
};

function tripActions(
  load: Load,
  user: User | null,
  open: { allocate: (l: AllocatableLoad) => void; pullOff: (t: PullOffTarget) => void },
): TripActions {
  const isStaff = !!user && STAFF_ROLES.has(user.role);
  const isBroker = user?.role === "broker";

  // A broker's own load comes in the full view (trip: null | {...}); a
  // marketplace load has no trip field at all, so it is never allocatable here.
  const canAllocate =
    load.trip === null &&
    ALLOCATABLE_STATUSES.has(load.status) &&
    ((isStaff && !!load.broker) || isBroker);

  const trip = load.trip;
  let pullOff: TripActions["pullOff"] = null;
  if ((isStaff || isBroker) && load.status === "allocated" && trip?.id && PULLABLE_TRIP_STATUSES.has(trip.status)) {
    const target = { tripId: trip.id, loadId: load.id, referenceNo: load.referenceNo };
    const departurePassed = dayOf(trip.departureDate) < addisToday();
    pullOff = {
      onClick: () => open.pullOff(target),
      disabledReason:
        isBroker && !departurePassed
          ? `You can pull it off once the departure date (${formatDate(trip.departureDate)}) has passed`
          : undefined,
    };
  }

  return {
    allocate: canAllocate
      ? () =>
          open.allocate({
            id: load.id,
            referenceNo: load.referenceNo,
            weightQuintal: load.weightQuintal,
            lane: load.lane,
            sellRate: load.sellRate,
          })
      : null,
    pullOff,
  };
}

type LoadDetailProps = {
  loadId: string | null;
  onClose: () => void;
};

const money = (value: string | null | undefined) => (value ? formatETB(Number(value)) : "—");

// A8: the comms log is staff only (the backend returns 403 to anyone else).
const DETAIL_TABS = [
  { value: "details", label: "Details" },
  { value: "comms", label: "Comms" },
];

export function LoadDetail({ loadId, onClose }: LoadDetailProps) {
  const { data: load, isLoading, isError, error } = useLoad(loadId);
  const [accepting, setAccepting] = useState<QuoteChain | null>(null);
  const user = useCurrentUser();
  const showComms = hasRole(user, "admin", "agent", "dispatcher");
  const [tab, setTab] = useState("details");

  function close() {
    setTab("details");
    onClose();
  }
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [allocating, setAllocating] = useState<AllocatableLoad | null>(null);
  const [pullingOff, setPullingOff] = useState<PullOffTarget | null>(null);
  const actions = load
    ? tripActions(load, user, { allocate: setAllocating, pullOff: setPullingOff })
    : null;

  // A7 status updates + A5 trip actions; staff also get the A8 comms tab around it.
  const body = load && actions && (
    <LoadDetailBody
      load={load}
      onAccept={setAccepting}
      onUpdateStatus={() => setUpdatingStatus(true)}
      tripActions={actions}
      // A broker's own load comes in the full view (trip field present); a
      // marketplace load has no trip field.
      showCarrierQuotes={
        hasRole(user, "admin", "agent", "dispatcher") ||
        (user?.role === "broker" && load.trip !== undefined)
      }
    />
  );

  return (
    <>
      <Modal
        open={loadId !== null}
        onClose={close}
        className="max-w-3xl"
        title={
          load && (
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-mono">{load.referenceNo}</span>
              <StatusBadge status={load.status} />
            </span>
          )
        }
        actions={
          <button type="button" className="btn btn-ghost" onClick={close}>
            Close
          </button>
        }
      >
        {isLoading && <p className="text-sm text-base-content/60">Loading load…</p>}
        {isError && (
          <p role="alert" className="alert alert-error alert-soft">
            {getErrorMessage(error)}
          </p>
        )}
        {load && body && !showComms && body}
        {load && body && showComms && (
          <Tabs tabs={DETAIL_TABS} value={tab} onChange={setTab}>
            {tab === "comms" ? <CommsPanel loadId={load.id} /> : body}
          </Tabs>
        )}
      </Modal>

      {/* Siblings of the Modal, not inside it — see QuotesPanelProps.onAccept. */}
      {load && (
        <AcceptQuoteDialog loadId={load.id} chain={accepting} onClose={() => setAccepting(null)} />
      )}
      <UpdateStatusModal
        load={updatingStatus && load ? load : null}
        onClose={() => setUpdatingStatus(false)}
      />
      <AllocateLoadModal load={allocating} onClose={() => setAllocating(null)} />
      <PullOffDialog target={pullingOff} onClose={() => setPullingOff(null)} />
    </>
  );
}

function LoadDetailBody({
  load,
  onAccept,
  onUpdateStatus,
  tripActions,
  showCarrierQuotes,
}: {
  load: Load;
  onAccept: (chain: QuoteChain) => void;
  onUpdateStatus: () => void;
  tripActions: TripActions;
  /** Broker (own loads) and staff only: carrier rates are never shown to shippers */
  showCarrierQuotes: boolean;
}) {
  const history = [...(load.statusHistory ?? [])].reverse();
  // A7: the backend lists what this user may do now; no button when nothing.
  const canUpdateStatus = (load.nextStatuses?.length ?? 0) > 0;

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {load.shipper && (
          <DetailItem label="Shipper">
            {load.shipper.name}
            <span className="block text-xs text-base-content/50">{load.shipper.phone}</span>
          </DetailItem>
        )}
        {load.broker !== undefined && (
          <DetailItem label="Winning broker">
            {load.broker ? (
              <>
                {load.broker.name}
                <span className="block text-xs text-base-content/50">{load.broker.phone}</span>
              </>
            ) : (
              "Open for quotes"
            )}
          </DetailItem>
        )}
        <DetailItem label="Lane">
          <RouteLabel
            origin={load.lane.originCity}
            destination={load.lane.destinationCity}
            note={load.lane.corridor ?? undefined}
          />
        </DetailItem>
        <DetailItem label="Cargo">
          {load.cargoDescription}
          {load.cargoType && <span className="block text-xs text-base-content/50">{load.cargoType}</span>}
        </DetailItem>
        <DetailItem label="Weight">{formatQ(Number(load.weightQuintal))}</DetailItem>
        {/* Absent in a broker's marketplace view (see Load type): hide, don't show "—". */}
        {load.sellRate !== undefined && <DetailItem label="Sell rate">{money(load.sellRate)}</DetailItem>}
        {load.shipperPayStatus !== undefined && (
          <DetailItem label="Shipper → broker payment">
            <StatusBadge status={load.shipperPayStatus} />
            {Number(load.shipperPaidAmount) > 0 && (
              <span className="block text-xs text-base-content/50">{money(load.shipperPaidAmount)} paid</span>
            )}
          </DetailItem>
        )}
        <DetailItem label="Posted">
          {formatDateTime(load.createdAt)}
          {load.postedVia !== undefined && (
            <span className="block text-xs text-base-content/50">
              {load.postedVia === "agent" ? "By agent" : "Shipper app"}
            </span>
          )}
        </DetailItem>
        {load.quoteCount !== undefined && (
          <DetailItem label="Quotes">
            {load.quoteCount === 0 ? "None yet" : `${load.quoteCount} received`}
          </DetailItem>
        )}
      </dl>

      <QuotesPanel load={load} onAccept={onAccept} />

      {load.trip !== undefined && (
      <section>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-medium">Trip</h4>
          {tripActions.allocate && (
            <Button size="sm" onClick={tripActions.allocate}>
              Put on a trip
            </Button>
          )}
          {tripActions.pullOff && (
            <div className="flex flex-col items-end gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={tripActions.pullOff.onClick}
                disabled={!!tripActions.pullOff.disabledReason}
              >
                Pull off trip
              </Button>
              {tripActions.pullOff.disabledReason && (
                <span className="text-xs text-base-content/50">{tripActions.pullOff.disabledReason}</span>
              )}
            </div>
          )}
        </div>
        {load.trip ? (
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {load.trip.truckPlate && (
              <DetailItem label="Truck">
                <span className="font-mono">{load.trip.truckPlate}</span>
              </DetailItem>
            )}
            {load.trip.carrier && (
              <DetailItem label="Carrier">
                {load.trip.carrier.name}
                <span className="block text-xs text-base-content/50">{load.trip.carrier.phone}</span>
              </DetailItem>
            )}
            <DetailItem label="Departure">{formatDate(load.trip.departureDate)}</DetailItem>
            <DetailItem label="Trip status">
              <StatusBadge status={load.trip.status} />
            </DetailItem>
            {load.allocation && (
              <>
                <DetailItem label="Allocated">{formatQ(Number(load.allocation.allocatedQuintal))}</DetailItem>
                <DetailItem label="Cost share">{money(load.allocation.costShare)}</DetailItem>
                <DetailItem label="Platform fee">{money(load.allocation.platformFee)}</DetailItem>
              </>
            )}
          </dl>
        ) : (
          <p className="text-sm text-base-content/50">Not allocated to a trip yet.</p>
        )}
      </section>
      )}

      {/* Broker ⇄ carrier negotiations for this load (broker and staff; hidden when none). */}
      {showCarrierQuotes && load.broker !== null && (
        <CarrierQuotesPanel params={{ loadId: load.id }} sellRate={load.sellRate} />
      )}

      {load.statusHistory !== undefined && (
      <section>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-medium">Status history</h4>
          {canUpdateStatus && (
            <Button size="sm" variant="ghost" onClick={onUpdateStatus}>
              Update status
            </Button>
          )}
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-base-content/50">No status changes yet.</p>
        ) : (
          <ul className="timeline timeline-vertical timeline-compact">
            {history.map((event, i) => (
              <li key={`${event.status}-${event.at}`}>
                {i > 0 && <hr />}
                <div className="timeline-middle">
                  <span
                    className={`block size-2.5 rounded-full ${i === 0 ? "bg-primary" : "bg-base-content/30"}`}
                  />
                </div>
                <div className="timeline-end mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={event.status} />
                    <span className="text-xs text-base-content/50">
                      {formatDateTime(event.at)} · {event.changedBy}
                      {event.location && ` · ${event.location}`}
                    </span>
                  </div>
                  {event.note && <p className="mt-1 text-sm">{event.note}</p>}
                </div>
                {i < history.length - 1 && <hr />}
              </li>
            ))}
          </ul>
        )}
      </section>
      )}
    </div>
  );
}
