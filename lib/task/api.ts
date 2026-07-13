import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  Board,
  BoardApiResponse,
  Task,
  TaskApiResponse,
  TaskCreatePayload,
  TaskListApiResponse,
  TaskUpdatePayload,
  TimerStartApiResponse,
  TimerStartResult,
  TimerStopApiResponse,
  TimerStopResult,
} from "@/lib/task/types";
import {
  TaskConflict,
  TimerRunningError,
  toBoardUI,
  toTaskUI,
  toTimerStartUI,
  toTimerStopUI,
} from "@/lib/task/types";

// ─── Internal fetch helpers (mirrors lib/deal/api.ts) ────────────────────────

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function doFetch(path: string, options?: RequestInit): Promise<Response> {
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

async function _retryOn401(path: string, options: RequestInit | undefined, res: Response): Promise<Response> {
  if (res.status !== 401) return res;
  try {
    const newToken = await getNewAccessToken();
    if (newToken) {
      document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
      return await doFetch(path, options);
    }
  } catch {
    // fall through
  }
  return res;
}

/**
 * Extract a human-readable message from a non-2xx JSON error body.
 *
 * Backend errors use the `{"error":{"code":..,"message":..}}` envelope (see
 * `lib/calendar/api.ts` / `lib/integration/api.ts`); `detail` forms are kept
 * as a fallback for any endpoint that still returns FastAPI's default shape.
 */
function extractErrorMessage(body: {
  error?: { code?: string; message?: string };
  detail?: string | { message?: string };
}): string {
  return (
    body?.error?.message ??
    (typeof body?.detail === "string" ? body.detail : body?.detail?.message) ??
    "Request failed"
  );
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  res = await _retryOn401(path, options, res);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(extractErrorMessage(body));
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

/** Like apiFetch but surfaces 409 conflicts and the E_TIMER_RUNNING guard as typed errors. */
async function apiFetchConflict<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  res = await _retryOn401(path, options, res);
  if (res.status === 409) {
    const body = (await res.json().catch(() => ({}))) as {
      updated_at?: string;
      error?: { code?: string; current_updated_at?: string };
    };
    if (body?.error?.code === "E_TIMER_RUNNING") throw new TimerRunningError();
    throw new TaskConflict(body?.error?.current_updated_at ?? body?.updated_at ?? undefined);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(extractErrorMessage(body));
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ─── Query-param types ────────────────────────────────────────────────────────

export interface ListTasksParams {
  stage_id?: string;
  pipeline_id?: string;
  assignee_user_id?: string;
  owner_user_id?: string;
  priority?: string;
  parent_kind?: string;
  parent_id?: string;
  /** tag_id filter (UUID) */
  tag?: string;
  /** ISO datetime string */
  due_at_from?: string;
  /** ISO datetime string */
  due_at_to?: string;
  /** Substring search over task name + description. */
  q?: string;
  cursor?: string;
  /** 0-based row offset for numbered-page pagination (mutually exclusive with cursor). */
  offset?: number;
  limit?: number;
}

// ─── Tasks API functions ──────────────────────────────────────────────────────

export async function listTasks(
  params: ListTasksParams = {}
): Promise<{ items: Task[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams();
  if (params.stage_id) qs.set("stage_id", params.stage_id);
  if (params.pipeline_id) qs.set("pipeline_id", params.pipeline_id);
  if (params.assignee_user_id) qs.set("assignee_user_id", params.assignee_user_id);
  if (params.owner_user_id) qs.set("owner_user_id", params.owner_user_id);
  if (params.priority) qs.set("priority", params.priority);
  if (params.parent_kind) qs.set("parent_kind", params.parent_kind);
  if (params.parent_id) qs.set("parent_id", params.parent_id);
  if (params.tag) qs.set("tag_id", params.tag);
  if (params.due_at_from) qs.set("due_at_from", params.due_at_from);
  if (params.due_at_to) qs.set("due_at_to", params.due_at_to);
  if (params.q) qs.set("q", params.q);
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.offset !== undefined) qs.set("offset", String(params.offset));
  if (params.limit !== undefined) qs.set("limit", String(params.limit));

  const query = qs.toString();
  const data = await apiFetch<TaskListApiResponse>(`/tasks${query ? `?${query}` : ""}`);
  return {
    items: data.items.map(toTaskUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}

export async function getTask(id: string): Promise<Task> {
  const data = await apiFetch<TaskApiResponse>(`/tasks/${id}`);
  return toTaskUI(data);
}

export async function createTask(payload: TaskCreatePayload): Promise<Task> {
  const data = await apiFetch<TaskApiResponse>("/tasks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return toTaskUI(data);
}

/**
 * PATCH /tasks/:id — `ifMatch` (the task's `updatedAt`) is sent as If-Match.
 * A 409 surfaces as a `TaskConflict` so callers can roll back optimistic UI.
 */
export async function updateTask(
  id: string,
  payload: TaskUpdatePayload,
  ifMatch?: string
): Promise<Task> {
  const extraHeaders: HeadersInit = ifMatch ? { "If-Match": ifMatch } : {};
  const data = await apiFetchConflict<TaskApiResponse>(`/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
    headers: extraHeaders,
  });
  return toTaskUI(data);
}

export async function deleteTask(id: string): Promise<void> {
  await apiFetch(`/tasks/${id}`, { method: "DELETE" });
}

export async function getBoard(pipelineId?: string): Promise<Board> {
  const qs = new URLSearchParams();
  if (pipelineId) qs.set("pipeline_id", pipelineId);
  const query = qs.toString();
  const data = await apiFetch<BoardApiResponse>(`/tasks/board${query ? `?${query}` : ""}`);
  return toBoardUI(data);
}

export async function listMyToday(): Promise<{ items: Task[]; total: number }> {
  const data = await apiFetch<TaskListApiResponse>("/tasks/me/today");
  return { items: data.items.map(toTaskUI), total: data.total };
}

/**
 * POST /tasks/:id/complete — moves to Done + sets completed_at.
 * Throws `TimerRunningError` (409 E_TIMER_RUNNING) if a timer is running, or
 * `TaskConflict` on a stale If-Match.
 */
export async function completeTask(id: string, ifMatch?: string): Promise<Task> {
  const extraHeaders: HeadersInit = ifMatch ? { "If-Match": ifMatch } : {};
  const data = await apiFetchConflict<TaskApiResponse>(`/tasks/${id}/complete`, {
    method: "POST",
    body: JSON.stringify({}),
    headers: extraHeaders,
  });
  return toTaskUI(data);
}

export async function startTimer(id: string): Promise<TimerStartResult> {
  const data = await apiFetch<TimerStartApiResponse>(`/tasks/${id}/timer/start`, {
    method: "POST",
    body: JSON.stringify({}),
  });
  return toTimerStartUI(data);
}

export async function stopTimer(id: string): Promise<TimerStopResult> {
  const data = await apiFetch<TimerStopApiResponse>(`/tasks/${id}/timer/stop`, {
    method: "POST",
    body: JSON.stringify({}),
  });
  return toTimerStopUI(data);
}
