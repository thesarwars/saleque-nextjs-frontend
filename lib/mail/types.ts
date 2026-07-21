/**
 * Types for the live mailbox read API (folders / threads / messages) —
 * EPIC-28, STORY-078.
 *
 * Mirrors the backend `Mail*` schemas exactly (snake_case, field for field —
 * see `app/modules/mailbox/schemas.py`), plus mapper functions that project
 * these raw API shapes onto the UI `Conversation`/`Message` interfaces
 * (`components/modules/dashboard/MailBox/types.ts`), which remain the
 * single source of truth the mailbox components import.
 *
 * As of STORY-078 the `GET /mail/threads` list row carries no per-message
 * data (only `MailThread`-level fields — id, subject, snippet,
 * last_message_at, message_count, unread_count); `messages: []` on the
 * mapped `Conversation`, fetched lazily on open. T14 review added the
 * thread's latest message's sender + paperclip flag directly onto the list
 * row (`last_from_name`/`last_from_email`/`last_has_attachments`) so list
 * rows can render them without a detail fetch — see
 * `toConversationListItemUI`. A later QA fix (STORY-078/082) made those
 * fields, plus `last_snippet`/`last_scheduled_at`/`last_folder_message_count`,
 * folder-aware: they resolve from the thread's latest message *within the
 * requested folder* (so Bin rows resolve from binned-but-not-purged
 * messages instead of matching nothing, and Scheduled rows carry the real
 * future delivery time).
 */

import type {
  Conversation,
  EmailAttachment,
  EmailRecipient,
  Message,
} from "@/components/modules/dashboard/MailBox/types";
import type { AttachmentApiResponse } from "@/lib/attachment/types";

// ─── Raw backend shapes ────────────────────────────────────────────────────────

/** The six folders `GET /mail/folders` and `GET /mail/threads` recognize. */
export type FolderName =
  | "inbox"
  | "sent"
  | "drafts"
  | "scheduled"
  | "important"
  | "bin";

export type ReadFilter = "unread" | "read";

export interface FolderCountOut {
  total: number;
  unread: number;
}

export interface MailFolderCountsOut {
  inbox: FolderCountOut;
  sent: FolderCountOut;
  drafts: FolderCountOut;
  scheduled: FolderCountOut;
  important: FolderCountOut;
  bin: FolderCountOut;
}

export interface MailThreadListItemOut {
  id: string;
  subject: string;
  snippet: string | null;
  last_message_at: string;
  message_count: number;
  unread_count: number;
  created_at: string;
  updated_at: string;
  /**
   * The thread's latest message's sender + paperclip flag, resolved within
   * the requested folder (STORY-078 T14 review; made folder-aware by a
   * later QA fix so Bin rows resolve from binned-but-not-purged messages).
   * `null`/`false` when the thread has no message matching the folder's
   * visibility predicate.
   */
  last_from_name: string | null;
  last_from_email: string | null;
  last_has_attachments: boolean;
  /** Preview text of the thread's latest message within the requested folder. `null` when none matches. */
  last_snippet: string | null;
  /** Real future delivery time of the thread's latest message within the requested folder (Scheduled folder only). `null` otherwise. */
  last_scheduled_at: string | null;
  /** Count of the thread's live messages within the requested folder. Defaults to 0. */
  last_folder_message_count: number;
}

export interface MailThreadListOut {
  items: MailThreadListItemOut[];
  total: number;
  page: number;
  page_size: number;
}

export interface MailRecipientOut {
  email: string;
  name: string | null;
}

export interface MailMessageOut {
  id: string;
  thread_id: string;
  direction: "inbound" | "outbound";
  /** Real `mail_messages.folder` values only — important/bin are cross-cutting predicates. */
  folder: "inbox" | "sent" | "drafts" | "scheduled";
  from_name: string | null;
  from_email: string;
  subject: string;
  body_html: string | null;
  body_text: string | null;
  snippet: string;
  is_read: boolean;
  is_important: boolean;
  has_attachments: boolean;
  /**
   * Set when inbound persistence skipped one or more attachments because the
   * workspace storage quota was hit (STORY-080). The `mail_messages` model
   * column already exists but `MailMessageOut` doesn't serialize it yet —
   * optional here so the UI degrades to `false` until the backend catches up.
   */
  attachments_truncated?: boolean;
  importance: "low" | "normal" | "high" | null;
  /**
   * SMTP send failure surface (STORY-079) — set when a compose/reply/forward
   * send attempt threw and the message was persisted to Drafts instead of
   * being lost. `null` for every message that sent (or was never a send
   * attempt) cleanly.
   */
  send_error: string | null;
  scheduled_at: string | null;
  sent_at: string | null;
  received_at: string | null;
  created_at: string;
  /**
   * Bin lifecycle (STORY-082) — `deleted_at` set on the first DELETE (moved
   * to Bin), `purged_at` set on the second (delete-forever) or Empty Bin.
   * Both `null` for a live message.
   */
  deleted_at: string | null;
  purged_at: string | null;
  to: MailRecipientOut[];
  cc: MailRecipientOut[];
  /** Only ever populated on the owner's own outbound messages. */
  bcc: MailRecipientOut[];
  attachments: AttachmentApiResponse[];
}

export interface MailThreadDetailOut {
  id: string;
  subject: string;
  snippet: string | null;
  last_message_at: string;
  message_count: number;
  unread_count: number;
  /** Oldest → newest. */
  messages: MailMessageOut[];
}

export interface MailMessagePatchIn {
  is_read?: boolean;
  is_important?: boolean;
}

// ─── Bin lifecycle — EPIC-28, STORY-082 (mirrors app/modules/mailbox/schemas.py) ──

/** Response for `POST /mail/bin/empty` — the number of messages purged (rows remain in the database). */
export interface MailBinEmptyOut {
  purged: number;
}

// ─── Bulk thread actions — list-view multi-select (mirrors app/modules/mailbox/schemas.py) ──

/**
 * What a bulk action does to every selected thread's messages *within the
 * listed folder*. `delete` follows the same Bin lifecycle as the
 * single-message DELETE: a live message is binned, an already-binned one
 * (i.e. a selection made in the Bin) is deleted forever.
 */
export type MailBulkAction =
  | "read"
  | "unread"
  | "important"
  | "not_important"
  | "delete"
  | "restore";

/** Body for `POST /mail/threads/bulk`. `restore` is only valid with `folder: "bin"`. */
export interface MailThreadBulkIn {
  thread_ids: string[];
  folder: FolderName;
  action: MailBulkAction;
}

/** Response for `POST /mail/threads/bulk` — threads matched, messages actually changed. */
export interface MailThreadBulkOut {
  threads: number;
  messages: number;
}

// ─── Compose / reply / forward — EPIC-28, STORY-079 (mirrors app/modules/mailbox/schemas.py) ──

/**
 * Body for `POST /mail/messages` — compose a brand-new message, or
 * re-save/send an existing draft/scheduled row in place (`id` set).
 * `draft: true` always wins over `scheduled_at` server-side.
 */
export interface MailComposeIn {
  id?: string;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  body_html: string;
  body_text?: string | null;
  thread_id?: string | null;
  draft: boolean;
  scheduled_at?: string | null;
}

/**
 * Body for `POST /mail/messages/{id}/reply`. Recipients are computed
 * server-side from the source message — no client-supplied to/cc/bcc here.
 */
export interface MailReplyIn {
  reply_all: boolean;
  body_html: string;
  body_text?: string | null;
  draft: boolean;
  scheduled_at?: string | null;
}

/** Body for `POST /mail/messages/{id}/forward` — recipients are caller-supplied. */
export interface MailForwardIn {
  to: string[];
  cc: string[];
  bcc: string[];
  body_html: string;
  body_text?: string | null;
  draft: boolean;
  scheduled_at?: string | null;
}

/** Splits a comma/semicolon-separated recipient input into trimmed, non-empty addresses. */
export function splitAddresses(input: string): string[] {
  return input
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Formats a `Date` as `"YYYY-MM-DDTHH:mm"` in LOCAL time — the `datetime-local`
 * input's value/min format ComposeWindow's schedule-send picker binds to
 * (STORY-082). Shared here (rather than kept local to ComposeWindow) so
 * reopening a Scheduled message for edit can reuse it to seed that input
 * from the message's UTC `scheduledAt`, e.g.
 * `toLocalDatetimeInputValue(new Date(scheduledAt))`.
 */
export function toLocalDatetimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// ─── Mappers: backend → UI (Conversation / Message) ────────────────────────────

function toRecipientUI(r: MailRecipientOut): EmailRecipient {
  return { email: r.email, name: r.name ?? r.email };
}

function toAttachmentUI(a: AttachmentApiResponse): EmailAttachment {
  return { id: a.id, name: a.name, contentType: a.mime_type, size: a.size_bytes, url: a.url };
}

const VALID_IMPORTANCE = new Set(["low", "normal", "high"]);

function toImportanceUI(v: string | null): "low" | "normal" | "high" {
  return v && VALID_IMPORTANCE.has(v) ? (v as "low" | "normal" | "high") : "normal";
}

/** Maps a `MailMessageOut` (thread detail) onto the UI `Message` shape. */
export function toMessageUI(m: MailMessageOut): Message {
  return {
    id: m.id,
    conversationId: m.thread_id,
    subject: m.subject,
    from: { name: m.from_name ?? m.from_email, email: m.from_email },
    toRecipients: m.to.map(toRecipientUI),
    ccRecipients: m.cc.length ? m.cc.map(toRecipientUI) : undefined,
    bccRecipients: m.bcc.length ? m.bcc.map(toRecipientUI) : undefined,
    bodyPreview: m.snippet,
    body: {
      contentType: m.body_html ? "HTML" : "Text",
      content: m.body_html ?? m.body_text ?? "",
    },
    isRead: m.is_read,
    isImportant: m.is_important,
    isDraft: m.folder === "drafts",
    // STORY-082: unsent and sitting in the Scheduled folder — drives the
    // Edit/Cancel-schedule affordances (and hides Reply/Forward) in
    // ConversationDetail.
    isScheduled: m.folder === "scheduled",
    hasAttachments: m.has_attachments,
    attachments: m.attachments.map(toAttachmentUI),
    attachmentsTruncated: m.attachments_truncated ?? false,
    importance: toImportanceUI(m.importance),
    receivedDateTime: m.received_at ?? m.sent_at ?? m.created_at,
    sentDateTime: m.sent_at ?? m.created_at,
    scheduledAt: m.scheduled_at,
    deletedAt: m.deleted_at,
    purgedAt: m.purged_at,
  };
}

/**
 * Maps a numbered-page thread row to a `Conversation`. List rows have no
 * per-message data yet (fetched lazily on open), so `messages` is empty —
 * `unreadCount`/`snippet`/`lastMessageAt`/`fromDisplay`/`hasAttachments`
 * carry what the list needs to render (STORY-078 T14 review).
 *
 * Every folder-scoped `last_*` field (`last_snippet`, `last_from_name`/
 * `last_from_email`, `last_has_attachments`, `last_scheduled_at`,
 * `last_folder_message_count`) is preferred UNCONDITIONALLY, never merely as
 * a fallback for an empty thread-level denorm — a QA fix (STORY-078/082)
 * found that for a partially-binned thread (>=1 live message elsewhere +
 * >=1 binned message) the thread-level `snippet`/`message_count` describe
 * the live message while `last_from_name` etc. already described the binned
 * one, so a Bin row rendered sender and snippet/count from two different
 * messages. Resolving every displayed field from the same folder-scoped
 * `last_*` set keeps a row internally consistent: everything it shows
 * describes the thread's latest message WITHIN THE REQUESTED FOLDER. This
 * also covers the fully-binned case (STORY-082 QA fix) where
 * `recompute_thread_denorms` nulls `thread.snippet` and zeroes
 * `thread.message_count` once no live message remains.
 */
export function toConversationListItemUI(
  item: MailThreadListItemOut,
  folder: FolderName
): Conversation {
  return {
    id: item.id,
    topic: item.subject,
    folder,
    messages: [],
    totalCount: item.last_folder_message_count,
    unreadCount: item.unread_count,
    snippet: item.last_snippet ?? item.snippet ?? "",
    lastMessageAt: item.last_message_at,
    fromDisplay: item.last_from_name ?? item.last_from_email ?? undefined,
    hasAttachments: item.last_has_attachments,
    scheduledAt: item.last_scheduled_at,
  };
}

/** Maps a fetched thread detail (messages included) to a `Conversation`. */
export function toConversationDetailUI(
  detail: MailThreadDetailOut,
  folder: FolderName
): Conversation {
  return {
    id: detail.id,
    topic: detail.subject,
    folder,
    messages: detail.messages.map(toMessageUI),
    totalCount: detail.message_count,
    unreadCount: detail.unread_count,
    snippet: detail.snippet ?? "",
    lastMessageAt: detail.last_message_at,
  };
}
