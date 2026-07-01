import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  IntegrationListOut,
  ConnectResponse,
  ConfigResponse,
  ConfigPatchRequest,
} from "@/lib/integration/types";
import {
  INTEGRATIONS,
  connectPath,
  disconnectPath,
  configPath,
} from "@/lib/integration/routes";

// ─── Typed API error ──────────────────────────────────────────────────────────

/**
 * Thrown when any integration API call returns a non-2xx status.
 *
 * `code` mirrors the backend error.code field (e.g. "E_INTEGRATION_NOT_FOUND").
 * Callers should check `instanceof AppApiError` before accessing `.code`.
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

// ─── Internal fetch helpers (mirrors lib/report/api.ts exactly) ───────────────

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

// ─── Integration API ──────────────────────────────────────────────────────────

/** GET /integrations — list all integration cards for the current workspace. */
export async function listIntegrations(): Promise<IntegrationListOut> {
  return apiFetch<IntegrationListOut>(INTEGRATIONS);
}

/**
 * POST /integrations/{kind}/connect — initiate the connect / OAuth flow.
 *
 * When `auth_url` is non-null in the response, the caller must redirect the
 * browser to it (e.g. `window.location.href = result.auth_url`).
 * When null, the integration connected without a redirect.
 */
export async function connectIntegration(kind: string): Promise<ConnectResponse> {
  return apiFetch<ConnectResponse>(connectPath(kind), { method: "POST" });
}

/**
 * POST /integrations/{kind}/disconnect — revoke the integration (204 no body).
 *
 * apiFetch returns {} on empty body; we cast to void here.
 */
export async function disconnectIntegration(kind: string): Promise<void> {
  await apiFetch<Record<string, never>>(disconnectPath(kind), { method: "POST" });
}

/** GET /integrations/{kind}/config — read the current integration config. */
export async function getIntegrationConfig(kind: string): Promise<ConfigResponse> {
  return apiFetch<ConfigResponse>(configPath(kind));
}

/**
 * PATCH /integrations/{kind}/config — update config and/or channel_map.
 *
 * Only the fields present in `body` are updated (partial update).
 * Returns the full updated config.
 */
export async function patchIntegrationConfig(
  kind: string,
  body: ConfigPatchRequest
): Promise<ConfigResponse> {
  return apiFetch<ConfigResponse>(configPath(kind), {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}
