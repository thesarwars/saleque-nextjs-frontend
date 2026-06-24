// API response shape (snake_case) — matches backend contract
export interface AuditLogEntryApiResponse {
  id: string;
  organization_id: string | null;
  actor_user_id: string | null;
  event_kind: string;
  target_kind: string | null;
  target_id: string | null;
  payload: Record<string, unknown> | null;
  actor_ip: string | null;
  created_at: string; // ISO-8601
}

export interface AuditLogListApiResponse {
  items: AuditLogEntryApiResponse[];
  next_cursor: string | null;
  total: number;
}

// UI shape (camelCase)
export interface AuditLogEntry {
  id: string;
  organizationId: string | null;
  actorUserId: string | null;
  eventKind: string;
  targetKind: string | null;
  targetId: string | null;
  payload: Record<string, unknown> | null;
  actorIp: string | null;
  createdAt: string; // ISO-8601
}

export interface AuditLogListResult {
  items: AuditLogEntry[];
  nextCursor: string | null;
  total: number;
}

export interface ListAuditLogParams {
  actorUserId?: string;
  eventKind?: string;
  dateFrom?: string;
  dateTo?: string;
  cursor?: string;
  limit?: number;
}

export function toAuditLogEntryUI(raw: AuditLogEntryApiResponse): AuditLogEntry {
  return {
    id: raw.id,
    organizationId: raw.organization_id,
    actorUserId: raw.actor_user_id,
    eventKind: raw.event_kind,
    targetKind: raw.target_kind,
    targetId: raw.target_id,
    payload: raw.payload,
    actorIp: raw.actor_ip,
    createdAt: raw.created_at,
  };
}
