import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  Notification,
  NotificationApiResponse,
  NotificationFeedApiResponse,
  NotificationFilter,
  NotificationPage,
  NotificationPageApiResponse,
  NotificationPreference,
  PreferenceMatrix,
  PreferenceMatrixApiResponse,
  PreferenceApiResponse,
  PreferenceUpdate,
  UnreadCountApiResponse,
} from "@/lib/notification/types";
import { toNotificationUI, toPreferenceUI } from "@/lib/notification/types";

// ─── Typed API error (exposes backend error.code) ────────────────────────────

export class AppApiError extends Error {
  readonly code: string;
  readonly status: number;
  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "AppApiError";
    this.code = code;
    this.status = status;
  }
}

// ─── Internal fetch helpers (mirrors lib/task/api.ts) ────────────────────────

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

async function _retryOn401(
  path: string,
  options: RequestInit | undefined,
  res: Response
): Promise<Response> {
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

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  res = await _retryOn401(path, options, res);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.detail?.message ?? body?.detail ?? "Request failed");
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ─── Notification API functions ───────────────────────────────────────────────

/**
 * GET /notifications/unread-count
 * Returns the number of unread notifications for the current user.
 */
export async function getUnreadCount(): Promise<number> {
  const data = await apiFetch<UnreadCountApiResponse>("/notifications/unread-count");
  return data.count;
}

/**
 * GET /notifications/recent?limit=<n>
 * Returns the most recent notifications for the current user.
 */
export async function getRecentNotifications(limit = 10): Promise<Notification[]> {
  const data = await apiFetch<NotificationFeedApiResponse>(
    `/notifications/recent?limit=${limit}`
  );
  const items: NotificationApiResponse[] = Array.isArray(data)
    ? (data as NotificationApiResponse[])
    : data.items;
  return items.map(toNotificationUI);
}

/**
 * POST /notifications/{id}/read
 * Marks a single notification as read (returns 200 with the updated notification).
 */
export async function markNotificationRead(id: string): Promise<void> {
  await apiFetch(`/notifications/${id}/read`, { method: "POST" });
}

/**
 * GET /notifications?filter=<filter>&cursor=<cursor>&limit=<limit>
 * Returns a paginated page of notifications for the current user.
 * Pass `cursor` from the previous response's `nextCursor` for subsequent pages.
 * `nextCursor === null` means the last page has been reached.
 */
export async function getNotificationFeed(
  filter: NotificationFilter = "all",
  cursor?: string,
  limit = 20
): Promise<NotificationPage> {
  const params = new URLSearchParams({ filter, limit: String(limit) });
  if (cursor) params.set("cursor", cursor);
  const data = await apiFetch<NotificationPageApiResponse>(
    `/notifications?${params.toString()}`
  );
  return {
    items: data.items.map(toNotificationUI),
    nextCursor: data.next_cursor,
  };
}

/**
 * POST /notifications/read-all
 * Marks all notifications as read for the current user.
 * Returns the number of updated notifications.
 */
export async function markAllNotificationsRead(): Promise<number> {
  const data = await apiFetch<{ updated: number }>("/notifications/read-all", {
    method: "POST",
  });
  return data.updated;
}

// ─── Preference fetch helper (surfaces backend error.code as AppApiError) ────

async function apiFetchPref<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  res = await _retryOn401(path, options, res);
  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as {
      error?: { code?: string; message?: string };
      detail?: string | { message?: string };
    };
    const code = body?.error?.code ?? "E_UNKNOWN";
    const message =
      body?.error?.message ??
      (typeof body?.detail === "string" ? body.detail : body?.detail?.message) ??
      "Request failed";
    throw new AppApiError(message, code, res.status);
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ─── Notification Preferences API (STORY-045 / T9) ───────────────────────────

/**
 * GET /notification-preferences
 * Returns the full preference matrix for the current user.
 */
export async function getPreferences(): Promise<PreferenceMatrix> {
  const data = await apiFetchPref<PreferenceMatrixApiResponse>("/notification-preferences");
  return {
    items: data.items.map((r: PreferenceApiResponse) => toPreferenceUI(r)),
    smsOptIn: data.sms_opt_in,
  };
}

/**
 * PATCH /notification-preferences/{event_kind}
 * Updates a single event-kind preference.
 */
export async function updatePreference(
  eventKind: string,
  patch: PreferenceUpdate
): Promise<NotificationPreference> {
  // Convert camelCase patch to snake_case for the wire
  const body: Record<string, unknown> = {};
  if (patch.inApp !== undefined) body.in_app = patch.inApp;
  if (patch.email !== undefined) body.email = patch.email;
  if (patch.sms !== undefined) body.sms = patch.sms;
  if (patch.push !== undefined) body.push = patch.push;
  if ("quietHoursStart" in patch) body.quiet_hours_start = patch.quietHoursStart ?? null;
  if ("quietHoursEnd" in patch) body.quiet_hours_end = patch.quietHoursEnd ?? null;
  if (patch.timezone !== undefined) body.timezone = patch.timezone;

  const data = await apiFetchPref<PreferenceApiResponse>(
    `/notification-preferences/${encodeURIComponent(eventKind)}`,
    { method: "PATCH", body: JSON.stringify(body) }
  );
  return toPreferenceUI(data);
}

/**
 * POST /auth/me/sms/opt-in
 * Records TCPA SMS opt-in for the current user.
 */
export async function smsOptIn(): Promise<void> {
  await apiFetchPref<{ sms_opt_in: boolean }>("/auth/me/sms/opt-in", { method: "POST" });
}

/**
 * POST /auth/me/sms/opt-out
 * Revokes TCPA SMS opt-in for the current user.
 */
export async function smsOptOut(): Promise<void> {
  await apiFetchPref<{ sms_opt_in: boolean }>("/auth/me/sms/opt-out", { method: "POST" });
}
