import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  MailFolderCountsOut,
  MailMessageOut,
  MailMessagePatchIn,
  MailThreadDetailOut,
  MailThreadListOut,
} from "@/lib/mail/types";
import {
  MAIL_FOLDERS,
  mailMessagePath,
  mailThreadPath,
  mailThreadsPath,
  type MailThreadsQueryParams,
} from "@/lib/mail/routes";

// ─── Typed API error (mirrors lib/emailSetup/api.ts exactly) ─────────────────

/**
 * Thrown when any mailbox API call returns a non-2xx status.
 *
 * `code` mirrors the backend error.code field.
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

// ─── Internal fetch helpers (mirrors lib/emailSetup/api.ts exactly) ──────────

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

// ─── Mailbox API ────────────────────────────────────────────────────────────

/** GET /mail/folders — totals + unread counts for the sidebar badges. */
export async function getFolders(): Promise<MailFolderCountsOut> {
  return apiFetch<MailFolderCountsOut>(MAIL_FOLDERS);
}

/** GET /mail/threads — numbered-page thread listing for a folder. */
export async function listThreads(params: MailThreadsQueryParams): Promise<MailThreadListOut> {
  return apiFetch<MailThreadListOut>(mailThreadsPath(params));
}

/** GET /mail/threads/{id} — thread detail with messages, oldest → newest. */
export async function getThread(id: string): Promise<MailThreadDetailOut> {
  return apiFetch<MailThreadDetailOut>(mailThreadPath(id));
}

/** PATCH /mail/messages/{id} — toggle is_read / is_important. */
export async function patchMessage(
  id: string,
  payload: MailMessagePatchIn
): Promise<MailMessageOut> {
  return apiFetch<MailMessageOut>(mailMessagePath(id), {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
