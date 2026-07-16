import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type { EmailSetupRead, EmailSetupTestResult, EmailSetupUpsert } from "@/lib/emailSetup/types";
import { EMAIL_SETUP, EMAIL_SETUP_TEST } from "@/lib/emailSetup/routes";

// ─── Typed API error (mirrors lib/calendar/api.ts exactly) ───────────────────

/**
 * Thrown when any email-setup API call returns a non-2xx status.
 *
 * `code` mirrors the backend error.code field. A `status === 422` (e.g.
 * `"E_NOT_AVAILABLE"`) means the email account setup feature is not
 * configured for this deployment — callers should render a "not available
 * yet" state rather than a hard error.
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

// ─── Internal fetch helpers (mirrors lib/calendar/api.ts exactly) ────────────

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

// ─── Email Setup API ───────────────────────────────────────────────────────────

/**
 * GET /email-setup — read the caller's own email account setup.
 *
 * Resolves to `null` when the user has no setup yet (200 with a null body).
 */
export async function getEmailSetup(): Promise<EmailSetupRead | null> {
  return apiFetch<EmailSetupRead | null>(EMAIL_SETUP);
}

/** PUT /email-setup — create or update (upsert) the caller's email account setup. */
export async function saveEmailSetup(payload: EmailSetupUpsert): Promise<EmailSetupRead> {
  return apiFetch<EmailSetupRead>(EMAIL_SETUP, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

/** PATCH /email-setup — enable or disable the caller's email account setup. */
export async function setEmailSetupEnabled(is_enabled: boolean): Promise<EmailSetupRead> {
  return apiFetch<EmailSetupRead>(EMAIL_SETUP, {
    method: "PATCH",
    body: JSON.stringify({ is_enabled }),
  });
}

/** POST /email-setup/test — test SMTP/IMAP connectivity without saving. */
export async function testEmailConnection(payload: EmailSetupUpsert): Promise<EmailSetupTestResult> {
  return apiFetch<EmailSetupTestResult>(EMAIL_SETUP_TEST, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/** DELETE /email-setup — remove the caller's email account setup (204 no body). */
export async function deleteEmailSetup(): Promise<void> {
  await apiFetch<Record<string, never>>(EMAIL_SETUP, { method: "DELETE" });
}
