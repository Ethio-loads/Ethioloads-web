"use client";

import { TriangleAlert } from "lucide-react";
import { StatusBadge } from "@/components/data-display/status-badge";
import { DetailItem, RouteLabel } from "@/components/data-display/table-cells";
import { Modal } from "@/components/feedback/modal";
import { formatDateTime, formatETB, formatQ } from "@/lib/format";
import type { Load } from "@/sample-data/operations";

type LoadDetailProps = {
  load: Load | null;
  onClose: () => void;
};

export function LoadDetail({ load, onClose }: LoadDetailProps) {
  return (
    <Modal
      open={load !== null}
      onClose={onClose}
      className="max-w-3xl"
      title={
        load && (
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono">{load.ref}</span>
            <StatusBadge status={load.status} />
          </span>
        )
      }
      actions={
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Close
        </button>
      }
    >
      {load && (
        <div className="flex flex-col gap-6">
          {load.exception && (
            <div role="alert" className="alert alert-warning alert-soft">
              <TriangleAlert className="size-4" aria-hidden />
              <span>{load.exception}</span>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <DetailItem label="Shipper">
              {load.shipper.name}
              <span className="block text-xs text-base-content/50">{load.shipper.code}</span>
            </DetailItem>
            <DetailItem label="Winning broker">
              {load.broker ? (
                <>
                  {load.broker.name}
                  <span className="block text-xs text-base-content/50">{load.broker.code}</span>
                </>
              ) : (
                "Open for quotes"
              )}
            </DetailItem>
            <DetailItem label="Lane">
              <RouteLabel
                origin={load.lane.originCity}
                destination={load.lane.destinationCity}
                note={load.lane.corridor}
              />
            </DetailItem>
            <DetailItem label="Cargo">
              {load.cargo}
              <span className="block text-xs text-base-content/50">{load.cargoType}</span>
            </DetailItem>
            <DetailItem label="Weight">{formatQ(load.weightQ)}</DetailItem>
            <DetailItem label="Sell rate">
              {load.sellRate ? formatETB(load.sellRate) : "—"}
            </DetailItem>
            <DetailItem label="Trip">
              {load.tripRef ? <span className="font-mono">{load.tripRef}</span> : "Not allocated"}
            </DetailItem>
            <DetailItem label="Shipper → broker payment">
              <StatusBadge status={load.shipperPayStatus} />
            </DetailItem>
            <DetailItem label="Posted">
              {formatDateTime(load.postedAt)}
              <span className="block text-xs text-base-content/50">
                {load.postedVia === "agent" ? "By agent" : "Shipper app"}
              </span>
            </DetailItem>
          </dl>

          <section>
            <h4 className="mb-2 text-sm font-medium">Quotes ({load.quotes.length})</h4>
            {load.quotes.length === 0 ? (
              <p className="text-sm text-base-content/50">No broker has quoted yet.</p>
            ) : (
              <div className="overflow-x-auto rounded-box border border-base-300">
                <table className="table table-sm [&_th]:font-medium [&_th]:text-base-content/50">
                  <thead>
                    <tr>
                      <th>Broker</th>
                      <th className="text-right">Amount</th>
                      <th className="text-right">Per q</th>
                      <th>Status</th>
                      <th>Received</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...load.quotes]
                      .sort((a, b) => a.amount - b.amount)
                      .map((quote) => (
                        <tr key={quote.id}>
                          <td>{quote.broker.name}</td>
                          <td className="text-right tabular-nums">{formatETB(quote.amount)}</td>
                          <td className="text-right tabular-nums text-base-content/60">
                            {Math.round(quote.amount / load.weightQ)}
                          </td>
                          <td>
                            <StatusBadge status={quote.status} />
                          </td>
                          <td className="text-base-content/60">{formatDateTime(quote.at)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section>
            <h4 className="mb-2 text-sm font-medium">Status history</h4>
            <ul className="timeline timeline-vertical timeline-compact">
              {load.history.map((event, i) => (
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
                        {formatDateTime(event.at)} · {event.by}
                      </span>
                    </div>
                    {event.note && <p className="mt-1 text-sm">{event.note}</p>}
                  </div>
                  {i < load.history.length - 1 && <hr />}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </Modal>
  );
}
