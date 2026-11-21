// Shapes for GET/POST /loads/:id/comms (A8). Staff only; ids arrive as strings.

export type CommsChannel = "whatsapp" | "phone" | "sms" | "in_person";

export type CommsDirection = "inbound" | "outbound";

export type CommsEntry = {
  id: string;
  channel: CommsChannel;
  direction: CommsDirection | null;
  note: string;
  location: string | null;
  at: string;
  loggedBy: { id: string; name: string } | null;
};

export type CommsListResponse = {
  data: CommsEntry[];
  total: number;
  take: number;
  skip: number;
};

/** Body for POST /loads/:id/comms. loggedBy comes from the session. */
export type CreateCommsInput = {
  channel: CommsChannel;
  direction?: CommsDirection;
  note: string;
  location?: string;
  /** ISO time it happened, if earlier; defaults to now. Not in the future. */
  at?: string;
};
