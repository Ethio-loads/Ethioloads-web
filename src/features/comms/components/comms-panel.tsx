"use client";

import { useState, type FormEvent } from "react";
import { ArrowDownLeft, ArrowUpRight, MessageCircle, MessageSquareText, Phone, Users } from "lucide-react";
import { useToast } from "@/components/feedback/toast";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/api-client";
import { formatDateTime } from "@/lib/format";
import { useCreateComms, useLoadComms } from "../hooks";
import type { CommsChannel, CommsDirection, CommsEntry } from "../types";

const CHANNELS: { value: CommsChannel; label: string; icon: typeof Phone }[] = [
  { value: "phone", label: "Phone call", icon: Phone },
  { value: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { value: "sms", label: "SMS", icon: MessageSquareText },
  { value: "in_person", label: "In person", icon: Users },
];

const channelOf = (value: CommsChannel) => CHANNELS.find((c) => c.value === value) ?? CHANNELS[0];

/** "2026-11-13T09:15" in the browser's local time, for <input type="datetime-local">. */
function localInputValue(date: Date) {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

/**
 * A8: the Comms tab of load detail — what staff said to the shipper, broker
 * or driver about this load. Staff only (the backend returns 403 to anyone
 * else, so LoadDetail shows this tab to staff only). Append-only: there is no
 * edit or delete; a mistake is corrected by logging a new entry.
 */
export function CommsPanel({ loadId }: { loadId: string }) {
  const comms = useLoadComms(loadId);
  const entries = comms.data?.data ?? [];

  return (
    <div className="flex flex-col gap-5">
      <NewEntryForm loadId={loadId} />

      <section aria-label="Comms log">
        <h4 className="mb-2 text-sm font-medium">
          Log {comms.data && <span className="text-base-content/50">({comms.data.total})</span>}
        </h4>
        {comms.isLoading && <p className="text-sm text-base-content/60">Loading comms…</p>}
        {comms.isError && (
          <p role="alert" className="alert alert-error alert-soft">
            {getErrorMessage(comms.error)}
          </p>
        )}
        {comms.isSuccess && entries.length === 0 && (
          <p className="rounded-box border border-dashed border-base-300 p-6 text-center text-sm text-base-content/60">
            No calls or messages logged for this load yet.
          </p>
        )}
        {entries.length > 0 && (
          <ul className="flex flex-col gap-3">
            {entries.map((entry) => (
              <EntryItem key={entry.id} entry={entry} />
            ))}
          </ul>
        )}
        {comms.data && comms.data.total > entries.length && (
          <p className="mt-2 text-xs text-base-content/50">
            Showing the latest {entries.length} of {comms.data.total}.
          </p>
        )}
      </section>
    </div>
  );
}

function EntryItem({ entry }: { entry: CommsEntry }) {
  const channel = channelOf(entry.channel);
  const Icon = channel.icon;
  const Direction = entry.direction === "inbound" ? ArrowDownLeft : ArrowUpRight;

  return (
    <li className="flex gap-3 rounded-box border border-base-300 p-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-base-200">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-base-content/60">
          <span className="font-medium text-base-content">{channel.label}</span>
          {entry.direction && (
            <span className="inline-flex items-center gap-0.5">
              <Direction className="size-3" aria-hidden />
              {entry.direction === "inbound" ? "Incoming" : "Outgoing"}
            </span>
          )}
          <span>· {formatDateTime(entry.at)}</span>
          {entry.loggedBy && <span>· {entry.loggedBy.name}</span>}
          {entry.location && <span>· {entry.location}</span>}
        </p>
        <p className="mt-1 whitespace-pre-line break-words text-sm">{entry.note}</p>
      </div>
    </li>
  );
}

function NewEntryForm({ loadId }: { loadId: string }) {
  const { toast } = useToast();
  const create = useCreateComms(loadId);
  const [channel, setChannel] = useState<CommsChannel>("phone");
  const [direction, setDirection] = useState<CommsDirection | "">("");
  const [note, setNote] = useState("");
  const [location, setLocation] = useState("");
  const [at, setAt] = useState("");
  const [error, setError] = useState<string>();

  function submit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    if (!note.trim()) {
      setError("Write what was said");
      return;
    }
    const when = at ? new Date(at) : null;
    if (when && when.getTime() > Date.now()) {
      setError("Time cannot be in the future");
      return;
    }
    create.mutate(
      {
        channel,
        ...(direction ? { direction } : {}),
        note: note.trim(),
        ...(location.trim() ? { location: location.trim() } : {}),
        ...(when ? { at: when.toISOString() } : {}),
      },
      {
        onSuccess: () => {
          toast("Logged", "success");
          setNote("");
          setLocation("");
          setAt("");
          setDirection("");
        },
      },
    );
  }

  return (
    <form onSubmit={submit} className="rounded-box border border-base-300 p-3" noValidate>
      <h4 className="text-sm font-medium">Log a call or message</h4>
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <fieldset className="fieldset">
          <label className="fieldset-legend" htmlFor="comms-channel">
            Channel
          </label>
          <Select
            id="comms-channel"
            value={channel}
            onChange={(e) => setChannel(e.target.value as CommsChannel)}
            options={CHANNELS.map((c) => ({ value: c.value, label: c.label }))}
          />
        </fieldset>
        <fieldset className="fieldset">
          <label className="fieldset-legend" htmlFor="comms-direction">
            Direction (optional)
          </label>
          <Select
            id="comms-direction"
            value={direction}
            onChange={(e) => setDirection(e.target.value as CommsDirection | "")}
            placeholder="—"
            options={[
              { value: "outbound", label: "Outgoing (we contacted them)" },
              { value: "inbound", label: "Incoming (they contacted us)" },
            ]}
          />
        </fieldset>
      </div>

      <fieldset className="fieldset">
        <label className="fieldset-legend" htmlFor="comms-note">
          What was said
        </label>
        <Textarea
          id="comms-note"
          rows={3}
          maxLength={2000}
          placeholder="e.g. Driver confirmed pickup at 14:00, seal 4471"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </fieldset>

      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <FormField
          id="comms-location"
          label="Location (optional)"
          placeholder="e.g. Mojo dry port"
          maxLength={200}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
        <FormField
          id="comms-at"
          label="When (leave empty for now)"
          type="datetime-local"
          max={localInputValue(new Date())}
          value={at}
          onChange={(e) => setAt(e.target.value)}
        />
      </div>

      {(error || create.isError) && (
        <p role="alert" className="alert alert-error alert-soft mt-2">
          {error ?? getErrorMessage(create.error)}
        </p>
      )}

      <div className="mt-3 flex justify-end">
        <Button type="submit" size="sm" loading={create.isPending}>
          Add to log
        </Button>
      </div>
    </form>
  );
}
