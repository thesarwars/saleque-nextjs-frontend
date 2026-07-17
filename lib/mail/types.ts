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
 * As of STORY-078 the `GET /mail/threads` list row does NOT include a
 * sender/from or has_attachments denorm (only `MailThread`-level fields —
 * id, subject, snippet, last_message_at, message_count, unread_count); that
 * data only exists per-message on thread *detail*. List rows are mapped
 * with an empty `messages: []` — see `toConversationListItemUI`.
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
  importance: "low" | "normal" | "high" | null;
  scheduled_at: string | null;
  sent_at: string | null;
  received_at: string | null;
  created_at: string;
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

// ─── Mappers: backend → UI (Conversation / Message) ────────────────────────────

function toRecipientUI(r: MailRecipientOut): EmailRecipient {
  return { email: r.email, name: r.name ?? r.email };
}

function toAttachmentUI(a: AttachmentApiResponse): EmailAttachment {
  return { id: a.id, name: a.name, contentType: a.mime_type, size: a.size_bytes };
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
    isDraft: m.folder === "drafts",
    hasAttachments: m.has_attachments,
    attachments: m.attachments.map(toAttachmentUI),
    importance: toImportanceUI(m.importance),
    receivedDateTime: m.received_at ?? m.sent_at ?? m.created_at,
    sentDateTime: m.sent_at ?? m.created_at,
  };
}

/**
 * Maps a numbered-page thread row to a `Conversation`. List rows have no
 * per-message data yet (fetched lazily on open), so `messages` is empty —
 * `unreadCount`/`snippet`/`lastMessageAt` carry what the list needs to render.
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
    totalCount: item.message_count,
    unreadCount: item.unread_count,
    snippet: item.snippet ?? "",
    lastMessageAt: item.last_message_at,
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
