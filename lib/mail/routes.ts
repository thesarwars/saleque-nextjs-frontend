/**
 * Mailbox (folders / threads / messages) API path constants — EPIC-28,
 * STORY-078.
 *
 * These are BFF-relative paths — do NOT include the API_PROXY_PREFIX ("/api/backend")
 * or the backend-internal prefix ("/api/internal"). The BFF proxy in
 * app/api/backend/[...path]/route.ts automatically prepends /api/internal,
 * so callers pass these paths directly to apiFetch (mirrors lib/emailSetup/routes.ts).
 *
 * Correct: apiFetch(MAIL_FOLDERS)      → /api/backend/mail/folders
 *                                      → proxied to /api/internal/mail/folders
 * Wrong:   apiFetch("/internal/mail/folders")  ← causes double-/internal 404
 */

import type { FolderName, ReadFilter } from "@/lib/mail/types";

/** Path for GET /mail/folders — totals + unread counts per folder. */
export const MAIL_FOLDERS = "/mail/folders" as const;

/** Base path for GET /mail/threads — numbered-page thread listing. */
export const MAIL_THREADS = "/mail/threads" as const;

export interface MailThreadsQueryParams {
  folder: FolderName;
  q?: string;
  read?: ReadFilter;
  /** 1-based page number (numbered pagination — no cursor/infinite scroll). */
  page?: number;
  page_size?: number;
}

/** Builds `/mail/threads?folder=...` with the numbered-page + filter query params. */
export function mailThreadsPath(params: MailThreadsQueryParams): string {
  const qs = new URLSearchParams();
  qs.set("folder", params.folder);
  if (params.q) qs.set("q", params.q);
  if (params.read) qs.set("read", params.read);
  qs.set("page", String(params.page ?? 1));
  qs.set("page_size", String(params.page_size ?? 20));
  return `${MAIL_THREADS}?${qs.toString()}`;
}

/** Path for POST /mail/threads/bulk — bulk action on the list's selected threads. */
export const MAIL_THREADS_BULK = "/mail/threads/bulk" as const;

/** Path for GET /mail/threads/{id} — thread detail with messages. */
export function mailThreadPath(id: string): string {
  return `${MAIL_THREADS}/${id}`;
}

/** Base path for PATCH /mail/messages/{id} and POST /mail/messages. */
export const MAIL_MESSAGES = "/mail/messages" as const;

/** Path for PATCH /mail/messages/{id} — toggle is_read / is_important. */
export function mailMessagePath(id: string): string {
  return `${MAIL_MESSAGES}/${id}`;
}

/** Path for POST /mail/messages/{id}/reply — reply / reply-all (STORY-079). */
export function mailMessageReplyPath(id: string): string {
  return `${MAIL_MESSAGES}/${id}/reply`;
}

/** Path for POST /mail/messages/{id}/forward — forward (STORY-079). */
export function mailMessageForwardPath(id: string): string {
  return `${MAIL_MESSAGES}/${id}/forward`;
}

/** Path for POST /mail/messages/{id}/restore — restore from Bin (STORY-082). */
export function mailMessageRestorePath(id: string): string {
  return `${MAIL_MESSAGES}/${id}/restore`;
}

/** Path for POST /mail/bin/empty — purge every one of the caller's binned messages (STORY-082). */
export const MAIL_BIN_EMPTY = "/mail/bin/empty" as const;
