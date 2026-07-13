import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  Activity as ActivityUI,
  ActivityUIType,
} from "@/components/shared/CommonPageDetailsComponent/types";

/** Actor info the API may embed alongside an activity (shape is best-effort). */
export interface ActivityActorApi {
  id?: string | null;
  user_id?: string | null;
  full_name?: string | null;
  name?: string | null;
  email?: string | null;
  avatar_url?: string | null;
}

export interface ActivityApiResponse {
  id: string;
  workspace_id: string;
  actor_user_id: string | null;
  /** Optional embedded actor record; absent on older/leaner responses. */
  actor?: ActivityActorApi | null;
  parent_kind: string;
  parent_id: string | null;
  kind: string;
  direction: string | null;
  subject: string | null;
  body: string | null;
  payload: unknown;
  occurred_at: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityListResponse {
  items: ActivityApiResponse[];
  next_cursor: string | null;
  total: number;
}

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function doFetch(path: string, options?: RequestInit): Promise<Response> {
  return fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
    ...options,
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
 * Maps every backend `kind` to a UI type. An unknown kind MUST map to "unknown"
 * (a generic fallback) — never silently to "notes", which would let it be edited
 * /deleted as a note. Keep this in sync with the backend activity kind set.
 */
export const KIND_TO_UI: Record<string, ActivityUIType> = {
  note: "notes",
  email: "Email",
  call: "Call",
  meeting: "Meeting",
  task_completed: "task_completed",
  status_change: "status_change",
  form: "Form",
  webinar: "webinar",
  system: "system",
};

function actorFromResponse(r: ActivityApiResponse): ActivityUI["actor"] {
  // Inbound / system-generated activities have no actor user.
  if (!r.actor && !r.actor_user_id) return null;
  const a = r.actor ?? {};
  const id = a.id ?? a.user_id ?? r.actor_user_id ?? null;
  if (!id) return null;
  const name =
    a.full_name ||
    a.name ||
    a.email ||
    `User ${id.slice(0, 8)}`;
  return { id, name, avatarUrl: a.avatar_url ?? null };
}

export function toActivityUI(r: ActivityApiResponse): ActivityUI {
  const occurred = new Date(r.occurred_at);
  const type: ActivityUIType = KIND_TO_UI[r.kind] ?? "unknown";
  return {
    id: r.id,
    type,
    title: r.subject || r.kind.replace(/_/g, " "),
    description: r.body ?? "",
    occurredAt: r.occurred_at,
    actor: actorFromResponse(r),
    // Only notes are user-authored content we allow editing/soft-deleting.
    editable: type === "notes",
    date: occurred.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    time: occurred.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

export interface CreateActivityPayload {
  parent_kind: "lead" | "account" | "deal" | "task";
  parent_id: string;
  kind: "note" | "email" | "call" | "meeting";
  subject?: string;
  body?: string;
  occurred_at?: string;
  /**
   * Email local-parts (the part before "@") of @-mentioned workspace members,
   * e.g. ["alice", "bob"].
   *
   * NOTE: the backend currently derives mentions by scanning @local-part tokens
   * in `body` via regex (`@([\w.\-]+)` matched against email local-parts). This
   * field is sent for forward-compatibility but is presently ignored server-side.
   * The authoritative mention signal is the @local-part tokens embedded in `body`.
   */
  mentions?: string[];
}

export async function createActivity(payload: CreateActivityPayload): Promise<ActivityUI> {
  const data = await apiFetch<ActivityApiResponse>("/activities", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return toActivityUI(data);
}

/**
 * Backend `ActivityUpdateIn` schema: `{ body: str }` only (required, min_length=1).
 * `subject` and `mentions` are NOT accepted by the server — omit them.
 */
export interface EditActivityPayload {
  /** New note body (HTML/text). Notes only — other kinds are immutable. Required by the backend. */
  body: string;
}

/** PATCH /activities/{id} — edit a note's body. */
export async function editActivity(
  id: string,
  payload: EditActivityPayload
): Promise<ActivityUI> {
  const data = await apiFetch<ActivityApiResponse>(`/activities/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return toActivityUI(data);
}

/** DELETE /activities/{id} — soft-deletes the activity server-side. */
export async function deleteActivity(id: string): Promise<void> {
  await apiFetch<void>(`/activities/${id}`, { method: "DELETE" });
}

export async function listActivities(
  parentKind: "lead" | "account" | "deal" | "task",
  parentId: string,
  params: {
    /** Backend kind (e.g. "note", "email"). Filters server-side so `total` counts
     *  only that kind — single-kind tabs must use this, never a client-side filter,
     *  or their page count would be derived from the wrong population. */
    kind?: string;
    cursor?: string;
    /** 0-based row offset for numbered-page pagination (mutually exclusive with cursor). */
    offset?: number;
    limit?: number;
  } = {}
): Promise<{ items: ActivityUI[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams({ parent_kind: parentKind, parent_id: parentId });
  if (params.kind) qs.set("kind", params.kind);
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.offset !== undefined) qs.set("offset", String(params.offset));
  if (params.limit) qs.set("limit", String(params.limit));
  const data = await apiFetch<ActivityListResponse>(`/activities?${qs.toString()}`);
  return {
    items: data.items.map(toActivityUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}

/**
 * Shape for an item in the unmatched-email triage queue.
 * Extends the base ActivityUI fields with email-specific payload fields
 * surfaced directly for easy rendering without payload casting.
 */
export interface UnmatchedActivityUI extends ActivityUI {
  from: string | null;
  messageId: string | null;
}

function toUnmatchedActivityUI(r: ActivityApiResponse): UnmatchedActivityUI {
  const base = toActivityUI(r);
  const payload = (r.payload ?? {}) as Record<string, unknown>;
  return {
    ...base,
    from: typeof payload.from === "string" ? payload.from : null,
    messageId: typeof payload.message_id === "string" ? payload.message_id : null,
  };
}

/**
 * GET /activities/unmatched?cursor=<opt>&limit=<opt>
 *
 * Returns inbound emails that matched no record in the workspace —
 * the "triage queue" shown on the /inbox page.
 */
export async function listUnmatchedActivities(
  params: { cursor?: string; limit?: number } = {}
): Promise<{ items: UnmatchedActivityUI[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams();
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();
  const data = await apiFetch<ActivityListResponse>(
    `/activities/unmatched${query ? `?${query}` : ""}`
  );
  return {
    items: data.items.map(toUnmatchedActivityUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}
