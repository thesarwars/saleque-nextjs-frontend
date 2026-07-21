import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  MailBinEmptyOut,
  MailComposeIn,
  MailFolderCountsOut,
  MailForwardIn,
  MailMessageOut,
  MailMessagePatchIn,
  MailReplyIn,
  MailThreadBulkIn,
  MailThreadBulkOut,
  MailThreadDetailOut,
  MailThreadListOut,
} from "@/lib/mail/types";
import {
  MAIL_BIN_EMPTY,
  MAIL_FOLDERS,
  MAIL_MESSAGES,
  MAIL_THREADS_BULK,
  mailMessageForwardPath,
  mailMessagePath,
  mailMessageReplyPath,
  mailMessageRestorePath,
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

/**
 * POST /mail/threads/bulk — apply one action (read/unread/important/
 * not_important/delete/restore) to every selected thread's messages within
 * `payload.folder`. Ids that aren't the caller's simply match nothing, so a
 * stale list page never fails the whole call — the response reports what
 * actually applied.
 */
export async function bulkThreadAction(payload: MailThreadBulkIn): Promise<MailThreadBulkOut> {
  return apiFetch<MailThreadBulkOut>(MAIL_THREADS_BULK, {
    method: "POST",
    body: JSON.stringify(payload),
  });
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

/**
 * POST /mail/messages — compose a brand-new message, or re-save/send an
 * existing draft/scheduled row in place (`payload.id`). `payload.draft`
 * decides Drafts vs. send-via-SMTP; an SMTP failure is never a thrown
 * error — the response comes back 201 with `folder: "drafts"` and
 * `send_error` set, so callers must check `folder`/`send_error`, not just
 * catch (STORY-079).
 */
export async function composeMessage(payload: MailComposeIn): Promise<MailMessageOut> {
  return apiFetch<MailMessageOut>(MAIL_MESSAGES, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * POST /mail/messages/{id}/reply — reply / reply-all to *id*; recipients
 * are computed server-side (STORY-079).
 */
export async function replyMessage(id: string, payload: MailReplyIn): Promise<MailMessageOut> {
  return apiFetch<MailMessageOut>(mailMessageReplyPath(id), {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * POST /mail/messages/{id}/forward — forward *id* to caller-supplied
 * recipients in a new thread (STORY-079).
 */
export async function forwardMessage(id: string, payload: MailForwardIn): Promise<MailMessageOut> {
  return apiFetch<MailMessageOut>(mailMessageForwardPath(id), {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * DELETE /mail/messages/{id} — Bin lifecycle (STORY-082): not yet binned ->
 * moves to Bin (`deleted_at` set); already binned -> delete-forever
 * (`purged_at` set), idempotent on a repeat call.
 */
export async function deleteMessage(id: string): Promise<MailMessageOut> {
  return apiFetch<MailMessageOut>(mailMessagePath(id), { method: "DELETE" });
}

/** POST /mail/messages/{id}/restore — clears `deleted_at`, returning the message to its original folder (STORY-082). */
export async function restoreMessage(id: string): Promise<MailMessageOut> {
  return apiFetch<MailMessageOut>(mailMessageRestorePath(id), { method: "POST" });
}

/** POST /mail/bin/empty — purges every one of the caller's binned messages (STORY-082). */
export async function emptyBin(): Promise<MailBinEmptyOut> {
  return apiFetch<MailBinEmptyOut>(MAIL_BIN_EMPTY, { method: "POST" });
}
