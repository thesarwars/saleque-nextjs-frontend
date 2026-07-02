import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type { CalendarConnectStartResponse, CalendarStatusResponse } from "@/lib/calendar/types";
import { CALENDAR_CONNECT, CALENDAR_DISCONNECT, CALENDAR_STATUS } from "@/lib/calendar/routes";

// ─── Typed API error (mirrors lib/integration/api.ts exactly) ────────────────

/**
 * Thrown when any calendar API call returns a non-2xx status.
 *
 * `code` mirrors the backend error.code field. Notably `"E_NOT_AVAILABLE"`
 * with `status === 422` means Google Calendar sync is not configured for
 * this deployment (creds unset / `google_calendar_enabled=false`) — callers
 * should render a "not available yet" state rather than a hard error.
 */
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

// ─── Internal fetch helpers (mirrors lib/integration/api.ts exactly) ─────────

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
    const body = (await res.json().catch(() => ({}))) as {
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

// ─── Calendar API ──────────────────────────────────────────────────────────────

/**
 * POST /calendar/google/connect — initiate the Google Calendar OAuth flow.
 *
 * On success, redirect the browser to `result.auth_url`
 * (`window.location.href = result.auth_url`). Throws `AppApiError` with
 * `status === 422` (`code === "E_NOT_AVAILABLE"`) when Google Calendar sync
 * is not configured for this deployment.
 */
export async function connectCalendar(): Promise<CalendarConnectStartResponse> {
  return apiFetch<CalendarConnectStartResponse>(CALENDAR_CONNECT, { method: "POST" });
}

/**
 * POST /calendar/google/disconnect — disconnect the caller's Google Calendar
 * connection (204 no body). Deliberately never 422s on the backend — always
 * safe to call, even when creds are unset. Idempotent.
 */
export async function disconnectCalendar(): Promise<void> {
  await apiFetch<Record<string, never>>(CALENDAR_DISCONNECT, { method: "POST" });
}

/**
 * GET /calendar/status — read the caller's Google Calendar connection status.
 *
 * Throws `AppApiError` with `status === 422` (`code === "E_NOT_AVAILABLE"`)
 * when Google Calendar sync is not configured for this deployment.
 */
export async function getCalendarStatus(): Promise<CalendarStatusResponse> {
  return apiFetch<CalendarStatusResponse>(CALENDAR_STATUS);
}
