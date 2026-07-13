import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  Board,
  BoardApiResponse,
  Deal,
  DealApiResponse,
  DealCreatePayload,
  DealListApiResponse,
  DealUpdatePayload,
  LosePayload,
  WinPayload,
} from "@/lib/deal/types";
import { DealConflict, toBoardUI, toDealUI } from "@/lib/deal/types";

// ─── Internal fetch helpers (mirrors lib/account/api.ts) ─────────────────────

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function doFetch(path: string, options?: RequestInit): Promise<Response> {
  // Spread `options` first, then set `headers` last — otherwise an `options`
  // that carries its own `headers` (e.g. If-Match on PATCH/win/lose) would
  // overwrite the merged headers and drop Authorization, causing a 401.
  return fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
  });
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken();
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
        res = await doFetch(path, options);
      }
    } catch {
      // fall through
    }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.detail?.message ?? body?.detail ?? "Request failed");
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

/**
 * Like apiFetch but surfaces HTTP 409 as a DealConflict instead of a generic
 * error. The server's response body is expected to contain the current
 * `updated_at` so callers can roll back an optimistic update.
 */
async function apiFetchConflict<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken();
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
        res = await doFetch(path, options);
      }
    } catch {
      // fall through
    }
  }
  if (res.status === 409) {
    // The backend 409 envelope is {error:{code,message}} today; the backend is
    // being updated (LOW-1) to also include a top-level `updated_at` field so
    // callers can roll back optimistic updates to the exact server timestamp.
    // Until that lands we extract `updated_at` if present and fall back to
    // `undefined` rather than fabricating a timestamp (which would be wrong).
    const body = await res.json().catch(() => ({})) as {
      updated_at?: string;
      error?: { code?: string; message?: string };
    };
    throw new DealConflict(body?.updated_at ?? undefined);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.detail?.message ?? body?.detail ?? "Request failed");
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ─── Query-param types ────────────────────────────────────────────────────────

export interface ListDealsParams {
  stage_id?: string;
  pipeline_id?: string;
  owner_user_id?: string;
  priority?: string;
  source?: string;
  /** tag_id filter (UUID) — maps to tag_id query param on the backend */
  tag?: string;
  /** "YYYY-MM-DD" */
  close_date_from?: string;
  /** "YYYY-MM-DD" */
  close_date_to?: string;
  /** ISO datetimes — deals won (closed_at) in [won_from, won_to); analytics drill-down. */
  won_from?: string;
  won_to?: string;
  q?: string;
  cursor?: string;
  /** 0-based row offset for numbered-page pagination (mutually exclusive with cursor). */
  offset?: number;
  limit?: number;
}

// ─── Deals API functions ──────────────────────────────────────────────────────

/**
 * GET /api/backend/deals
 *
 * Returns a paginated list of deals for the authenticated workspace.
 * All filter params are optional; omitted params are not sent to the server.
 */
export async function listDeals(
  params: ListDealsParams = {}
): Promise<{ items: Deal[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams();
  if (params.stage_id) qs.set("stage_id", params.stage_id);
  if (params.pipeline_id) qs.set("pipeline_id", params.pipeline_id);
  if (params.owner_user_id) qs.set("owner_user_id", params.owner_user_id);
  if (params.priority) qs.set("priority", params.priority);
  if (params.source) qs.set("source", params.source);
  if (params.tag) qs.set("tag_id", params.tag);
  if (params.close_date_from) qs.set("close_date_from", params.close_date_from);
  if (params.close_date_to) qs.set("close_date_to", params.close_date_to);
  if (params.won_from) qs.set("won_from", params.won_from);
  if (params.won_to) qs.set("won_to", params.won_to);
  if (params.q) qs.set("q", params.q);
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.offset !== undefined) qs.set("offset", String(params.offset));
  if (params.limit !== undefined) qs.set("limit", String(params.limit));

  const query = qs.toString();
  const data = await apiFetch<DealListApiResponse>(`/deals${query ? `?${query}` : ""}`);
  return {
    items: data.items.map(toDealUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}

/**
 * GET /api/backend/deals/:id
 */
export async function getDeal(id: string): Promise<Deal> {
  const data = await apiFetch<DealApiResponse>(`/deals/${id}`);
  return toDealUI(data);
}

/**
 * POST /api/backend/deals
 */
export async function createDeal(payload: DealCreatePayload): Promise<Deal> {
  const data = await apiFetch<DealApiResponse>("/deals", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return toDealUI(data);
}

/**
 * PATCH /api/backend/deals/:id
 *
 * When `ifMatch` is provided it is sent as the `If-Match` header. The value
 * must be the deal's `updatedAt` ISO string (== the ETag on the backend).
 *
 * A 409 response is surfaced as a `DealConflict` error (not a generic Error),
 * so callers can detect it with `err instanceof DealConflict` and access
 * `err.serverUpdatedAt` to roll back any optimistic UI update.
 */
export async function updateDeal(
  id: string,
  payload: DealUpdatePayload,
  ifMatch?: string
): Promise<Deal> {
  const extraHeaders: HeadersInit = ifMatch ? { "If-Match": ifMatch } : {};
  const data = await apiFetchConflict<DealApiResponse>(`/deals/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
    headers: extraHeaders,
  });
  return toDealUI(data);
}

/**
 * DELETE /api/backend/deals/:id
 */
export async function deleteDeal(id: string): Promise<void> {
  await apiFetch(`/deals/${id}`, { method: "DELETE" });
}

/**
 * GET /api/backend/deals/board?pipeline_id=...
 *
 * Returns all pipeline stages with their nested deals, ready for Kanban
 * rendering. `pipelineId` is optional; omitting it returns the default
 * pipeline's board.
 */
export async function getBoard(pipelineId?: string): Promise<Board> {
  const qs = new URLSearchParams();
  if (pipelineId) qs.set("pipeline_id", pipelineId);
  const query = qs.toString();
  const data = await apiFetch<BoardApiResponse>(`/deals/board${query ? `?${query}` : ""}`);
  return toBoardUI(data);
}

/**
 * POST /api/backend/deals/:id/win
 *
 * Marks a deal as won. `close_reason` is optional per WinIn schema.
 * Supports `If-Match` header and surfaces 409 as `DealConflict`.
 */
export async function winDeal(
  id: string,
  payload: WinPayload = {},
  ifMatch?: string
): Promise<Deal> {
  const extraHeaders: HeadersInit = ifMatch ? { "If-Match": ifMatch } : {};
  const data = await apiFetchConflict<DealApiResponse>(`/deals/${id}/win`, {
    method: "POST",
    body: JSON.stringify(payload),
    headers: extraHeaders,
  });
  return toDealUI(data);
}

/**
 * POST /api/backend/deals/:id/lose
 *
 * Marks a deal as lost. `close_reason` is REQUIRED per LoseIn schema
 * (min_length=1). Supports `If-Match` header and surfaces 409 as
 * `DealConflict`.
 */
export async function loseDeal(
  id: string,
  payload: LosePayload,
  ifMatch?: string
): Promise<Deal> {
  const extraHeaders: HeadersInit = ifMatch ? { "If-Match": ifMatch } : {};
  const data = await apiFetchConflict<DealApiResponse>(`/deals/${id}/lose`, {
    method: "POST",
    body: JSON.stringify(payload),
    headers: extraHeaders,
  });
  return toDealUI(data);
}
