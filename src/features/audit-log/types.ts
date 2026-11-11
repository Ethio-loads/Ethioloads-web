export type AuditActorRole =
  | "admin"
  | "agent"
  | "dispatcher"
  | "shipper"
  | "carrier"
  | "broker";

export type AuditRow = {
  id: string;
  at: string;
  action: string;
  subjectType: string;
  subjectId: string;
  meta: Record<string, unknown> | null;
  ip: string | null;
  userAgent: string | null;
  actorId: string | null;
  actorName: string | null;
  actorRole: AuditActorRole | null;
  actor: {
    id: string;
    name: string;
    phone: string;
    role: AuditActorRole;
  } | null;
};

export type AuditListResponse = {
  data: AuditRow[];
  total: number;
  take: number;
  skip: number;
};

export type ListAuditParams = {
  actorId?: string;
  subjectType?: string;
  subjectId?: string;
  action?: string;
  from?: string;
  to?: string;
  take?: number;
  skip?: number;
};