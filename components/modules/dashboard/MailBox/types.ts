export interface EmailRecipient {
  email: string;
  name: string;
}

export interface EmailAttachment {
  id: string;
  name: string;
  contentType: string;
  size: number;
  /** Proxied download URL returned by the backend (may be null before storage is resolved). */
  url: string | null;
}

export interface Message {
  id: string;
  conversationId: string;
  subject: string;
  from: EmailRecipient;
  toRecipients: EmailRecipient[];
  ccRecipients?: EmailRecipient[];
  bccRecipients?: EmailRecipient[];
  bodyPreview: string;
  body: {
    contentType: "HTML" | "Text";
    content: string;
  };
  isRead: boolean;
  /** True when this message is flagged Important (backend `is_important`, toggled via `PATCH /mail/messages/{id}`). */
  isImportant: boolean;
  isDraft: boolean;
  /** True while this message is unsent and sitting in the Scheduled folder (backend `folder === "scheduled"`) — STORY-082. */
  isScheduled: boolean;
  hasAttachments: boolean;
  attachments: EmailAttachment[];
  /**
   * True when persisting this message's inbound attachments hit the
   * workspace storage quota and one or more files were skipped (STORY-080).
   * Not yet serialized by the backend `MailMessageOut` — defaults to false
   * until that lands; kept optional-safe via the mapper.
   */
  attachmentsTruncated: boolean;
  importance: "low" | "normal" | "high";
  receivedDateTime: string;
  sentDateTime: string;
  /** ISO datetime this message is scheduled to send — set only while `folder === "scheduled"` (STORY-082). */
  scheduledAt: string | null;
  /**
   * Bin lifecycle (STORY-082) — `deletedAt` set once moved to Bin,
   * `purgedAt` set once delete-forever'd (or via Empty Bin). Both `null`
   * for a live message.
   */
  deletedAt: string | null;
  purgedAt: string | null;
}

export interface Conversation {
  id: string;
  topic: string;
  folder: "inbox" | "sent" | "drafts" | "scheduled" | "important" | "bin";
  /** Oldest → newest. Empty for list rows until the thread is opened (STORY-078: list rows carry no per-message data). */
  messages: Message[];
  totalCount: number;
  /** Unread message count for this thread (from the live mailbox API — `GET /mail/folders` / `/mail/threads`). */
  unreadCount: number;
  /** Preview text for list rows, shown before the full thread is fetched. */
  snippet: string;
  /** ISO datetime of the most recent message — drives the list-row smart date. */
  lastMessageAt: string;
  /** Sender display (name, falling back to email) of the thread's latest message within the list's folder — list rows only (STORY-078 T14 review). */
  fromDisplay?: string;
  /** True when the thread's latest message within the list's folder has attachments — list rows only (STORY-078 T14 review). */
  hasAttachments?: boolean;
  /** Real future delivery time of the thread's latest message in the Scheduled folder (backend `last_scheduled_at`) — list rows only, `null`/undefined otherwise (STORY-082 QA fix). */
  scheduledAt?: string | null;
}
