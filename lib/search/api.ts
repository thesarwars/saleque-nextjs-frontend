import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  SearchResultItem,
  SearchResultItemApiResponse,
  SearchResultKind,
  SearchResults,
  SearchResultsApiResponse,
} from "@/lib/search/types";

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

// ─── Internal fetch helpers (mirrors lib/notification/api.ts) ────────────────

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

// ─── snake→camel mappers ──────────────────────────────────────────────────────

/**
 * Maps a single raw (snake_case) search result item to the camelCase UI type.
 */
export function mapItem(raw: SearchResultItemApiResponse): SearchResultItem {
  return {
    id: raw.id,
    recordId: raw.record_id,
    recordKind: raw.record_kind,
    title: raw.title,
    subtitle: raw.subtitle,
    body: raw.body,
    ownerId: raw.owner_id,
    updatedAt: raw.updated_at,
    score: raw.score,
  };
}

/**
 * Maps raw API response (all 5 buckets, snake_case) to the camelCase SearchResults.
 * Handles missing or empty buckets defensively by defaulting to [].
 */
export function mapResults(raw: Partial<SearchResultsApiResponse>): SearchResults {
  return {
    leads: (raw.leads ?? []).map(mapItem),
    accounts: (raw.accounts ?? []).map(mapItem),
    deals: (raw.deals ?? []).map(mapItem),
    tasks: (raw.tasks ?? []).map(mapItem),
    activities: (raw.activities ?? []).map(mapItem),
  };
}

// ─── Search API ───────────────────────────────────────────────────────────────

const EMPTY_RESULTS: SearchResults = {
  leads: [],
  accounts: [],
  deals: [],
  tasks: [],
  activities: [],
};

/**
 * GET /search?q=<str>&kind=<kind>&limit=<n>  (proxied to backend /api/internal/search)
 *
 * Searches the workspace across all (or a single) record kind.
 *
 * Short-circuit optimisation: if `q` is empty or whitespace we return all-empty
 * buckets immediately without making a network call (the backend would return
 * the same result per the frozen contract, but skipping the round-trip is
 * cheaper and avoids unnecessary auth overhead).
 *
 * @param q     - The search query string.
 * @param kind  - Optional: restrict results to one record kind.
 * @param limit - Number of results per bucket, 1–50 (default 50; clamped to ≤50).
 */
export async function searchWorkspace(
  q: string,
  kind?: SearchResultKind,
  limit = 50
): Promise<SearchResults> {
  // Short-circuit: empty/whitespace query → all-empty buckets, no network call.
  if (!q.trim()) {
    return EMPTY_RESULTS;
  }

  const effectiveLimit = Math.min(limit, 50);
  const params = new URLSearchParams({ q, limit: String(effectiveLimit) });
  if (kind) {
    params.set("kind", kind);
  }

  const raw = await apiFetch<SearchResultsApiResponse>(
    `/search?${params.toString()}`
  );
  return mapResults(raw);
}
