// ─── Tag shape shared with the deals module ──────────────────────────────────

export interface DealTagApi {
  id: string;
  name: string;
  color?: string | null;
}

// ─── AI insight shape (stored-only, EPIC-12) ─────────────────────────────────

export interface AiInsightApi {
  id?: string;
  type?: string;
  content?: string;
  [key: string]: unknown;
}

// ─── API response (snake_case — mirrors DealOut from backend schemas.py) ─────

export interface DealApiResponse {
  id: string;
  organization_id: string;
  workspace_id: string;
  owner_user_id: string;
  account_id: string | null;
  linked_lead_id: string | null;
  name: string;
  /** Value in cents (e.g. 10000 = $100.00) */
  amount_cents: number;
  currency: string;
  pipeline_id: string;
  stage_id: string;
  priority: string;
  source: string | null;
  contact_name: string | null;
  contact_email: string | null;
  /** ISO date string "YYYY-MM-DD" */
  close_date: string | null;
  /** ISO datetime string */
  closed_at: string | null;
  close_reason: string | null;
  /** 0–100 */
  win_probability: number | null;
  last_activity_at: string | null;
  /** ISO datetime string */
  created_at: string;
  /** ISO datetime string — used as the ETag value for If-Match */
  updated_at: string;
  /** Stored-only (EPIC-12) */
  tags: DealTagApi[];
  /** Stored-only (EPIC-12) */
  ai_insights: AiInsightApi[];
}

export interface DealListApiResponse {
  items: DealApiResponse[];
  next_cursor: string | null;
  total: number;
}

// ─── UI type (camelCase — consumed by list/Kanban/detail pages) ──────────────

export interface Deal {
  id: string;
  organizationId: string;
  workspaceId: string;
  ownerUserId: string;
  accountId: string | null;
  linkedLeadId: string | null;
  name: string;
  /**
   * Monetary value in dollars (amount_cents / 100).
   * Keep `amountCents` alongside for cases that need the raw integer.
   */
  amount: number;
  amountCents: number;
  currency: string;
  pipelineId: string;
  stageId: string;
  priority: string;
  source: string | null;
  contactName: string | null;
  contactEmail: string | null;
  closeDate: string | null;
  closedAt: string | null;
  closeReason: string | null;
  /** 0–100 */
  winProbability: number | null;
  lastActivityAt: string | null;
  /** Formatted display date derived from lastActivityAt ?? updatedAt */
  lastUpdate: string;
  createdAt: string;
  updatedAt: string;
  /** Tag names (display) */
  tags: string[];
  /** Stored-only AI insights (EPIC-12) */
  aiInsights: AiInsightApi[];
}

/** Map a raw API response to the camelCase UI shape. */
export function toDealUI(r: DealApiResponse): Deal {
  const ts = r.last_activity_at ?? r.updated_at;
  const lastUpdate = ts
    ? new Date(ts).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";
  return {
    id: r.id,
    organizationId: r.organization_id,
    workspaceId: r.workspace_id,
    ownerUserId: r.owner_user_id,
    accountId: r.account_id,
    linkedLeadId: r.linked_lead_id,
    name: r.name,
    amount: r.amount_cents / 100,
    amountCents: r.amount_cents,
    currency: r.currency,
    pipelineId: r.pipeline_id,
    stageId: r.stage_id,
    priority: r.priority,
    source: r.source,
    contactName: r.contact_name,
    contactEmail: r.contact_email,
    closeDate: r.close_date,
    closedAt: r.closed_at,
    closeReason: r.close_reason,
    winProbability: r.win_probability,
    lastActivityAt: r.last_activity_at,
    lastUpdate,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    tags: r.tags?.map((t) => t.name) ?? [],
    aiInsights: r.ai_insights ?? [],
  };
}

// ─── Board types (mirrors BoardStageOut / BoardOut from backend schemas.py) ──

export interface BoardStage {
  id: string;
  name: string;
  color: string | null;
  deals: Deal[];
}

export interface Board {
  stages: BoardStage[];
}

/** Raw API shape for BoardStageOut */
export interface BoardStageApiResponse {
  id: string;
  name: string;
  color: string | null;
  deals: DealApiResponse[];
}

/** Raw API shape for BoardOut */
export interface BoardApiResponse {
  stages: BoardStageApiResponse[];
}

export function toBoardUI(r: BoardApiResponse): Board {
  return {
    stages: r.stages.map((s) => ({
      id: s.id,
      name: s.name,
      color: s.color,
      deals: s.deals.map(toDealUI),
    })),
  };
}

// ─── Create / Update payloads (snake_case — sent verbatim to the backend) ────

export interface DealCreatePayload {
  pipeline_id: string;
  stage_id: string;
  name: string;
  amount_cents?: number;
  currency?: string;
  priority?: string;
  source?: string | null;
  contact_name?: string | null;
  contact_email?: string | null;
  /** "YYYY-MM-DD" */
  close_date?: string | null;
  win_probability?: number | null;
  account_id?: string | null;
  linked_lead_id?: string | null;
  owner_user_id?: string | null;
}

export interface DealUpdatePayload {
  name?: string;
  pipeline_id?: string;
  stage_id?: string;
  amount_cents?: number;
  currency?: string;
  priority?: string;
  source?: string | null;
  contact_name?: string | null;
  contact_email?: string | null;
  /** "YYYY-MM-DD" */
  close_date?: string | null;
  win_probability?: number | null;
  account_id?: string | null;
  linked_lead_id?: string | null;
  owner_user_id?: string | null;
}

// ─── Win / Lose payloads ─────────────────────────────────────────────────────

export interface WinPayload {
  close_reason?: string | null;
}

export interface LosePayload {
  /** Required by backend (min_length=1) */
  close_reason: string;
}

// ─── Conflict result for 409 responses ───────────────────────────────────────

/**
 * Thrown by `updateDeal`, `winDeal`, and `loseDeal` when the server returns 409.
 *
 * `serverUpdatedAt` is the `updated_at` value of the server's current version
 * of the deal — callers should use it to roll back an optimistic update and
 * offer the user a merge/retry flow.
 */
export class DealConflict extends Error {
  readonly serverUpdatedAt: string;

  constructor(serverUpdatedAt: string) {
    super("Deal was modified by another request. Fetch the current version and retry.");
    this.name = "DealConflict";
    this.serverUpdatedAt = serverUpdatedAt;
  }
}
