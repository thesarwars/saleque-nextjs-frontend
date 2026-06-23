import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  AnalyticsExportResult,
  AnalyticsOverview,
  AnalyticsOverviewApiResponse,
  AnalyticsExportBackgroundApiResponse,
  AnalyticsRange,
} from "@/lib/analytics/types";
import { mapOverview } from "@/lib/analytics/types";
import { ANALYTICS_EXPORT, ANALYTICS_OVERVIEW } from "@/lib/analytics/routes";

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

// ─── Internal fetch helpers (mirrors lib/search/api.ts) ──────────────────────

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

// ─── Analytics API ─────────────────────────────────────────────────────────────

/**
 * GET /analytics/overview?range=<range>[&from=<date>&to=<date>]
 *
 * Fetches the full analytics overview for the current workspace.
 *
 * `from` and `to` are only included in the query string when provided;
 * they are required by the backend only when `range === "custom"`.
 *
 * @param range - Date-range preset or "custom".
 * @param from  - ISO-8601 date string (inclusive start). Only for range="custom".
 * @param to    - ISO-8601 date string (inclusive end).  Only for range="custom".
 */
export async function getOverview(
  range: AnalyticsRange,
  from?: string,
  to?: string
): Promise<AnalyticsOverview> {
  const params = new URLSearchParams({ range });
  if (from) params.set("from", from);
  if (to) params.set("to", to);

  const raw = await apiFetch<AnalyticsOverviewApiResponse>(
    `${ANALYTICS_OVERVIEW}?${params.toString()}`
  );
  return mapOverview(raw);
}

/**
 * GET /analytics/export?range=<range>[&from=<date>&to=<date>]
 *
 * Requests a CSV export of analytics data.
 *
 * Response semantics (per EPIC-14 contract):
 * - ≤90 days  → 200 with `text/csv` body  → returns { kind: "sync", csvText }
 * - >90 days  → 202 with `{ task_id, status }` JSON → returns { kind: "background", taskId }
 *
 * Callers MUST check the returned discriminant before consuming the value:
 *
 *   const result = await requestExport("30d");
 *   if (result.kind === "sync") {
 *     // trigger browser download with result.csvText
 *   } else {
 *     // show "you'll receive an email" toast; result.taskId for tracking
 *   }
 *
 * @param range   - Date-range preset or "custom".
 * @param from    - ISO-8601 date string. Only for range="custom".
 * @param to      - ISO-8601 date string. Only for range="custom".
 */
export async function requestExport(
  range: AnalyticsRange,
  from?: string,
  to?: string
): Promise<AnalyticsExportResult> {
  const params = new URLSearchParams({ range });
  if (from) params.set("from", from);
  if (to) params.set("to", to);

  const url = `${ANALYTICS_EXPORT}?${params.toString()}`;

  // Use raw doFetch + _retryOn401 here (not apiFetch) because we need to
  // distinguish 200 (CSV text) from 202 (background task JSON) — apiFetch
  // would parse both as JSON and discard the CSV text.
  let res = await doFetch(url, { method: "GET" });
  res = await _retryOn401(url, { method: "GET" }, res);

  if (!res.ok && res.status !== 202) {
    const errBody = await res.json().catch(() => ({})) as {
      error?: { code?: string; message?: string };
      detail?: string | { message?: string };
    };
    const code = errBody?.error?.code ?? "E_UNKNOWN";
    const message =
      errBody?.error?.message ??
      (typeof errBody?.detail === "string"
        ? errBody.detail
        : errBody?.detail?.message) ??
      "Export request failed";
    throw new AppApiError(message, code, res.status);
  }

  if (res.status === 202) {
    const data = await res.json() as AnalyticsExportBackgroundApiResponse;
    return { kind: "background", taskId: data.task_id };
  }

  // 200 → synchronous CSV text
  const csvText = await res.text();
  return { kind: "sync", csvText };
}
