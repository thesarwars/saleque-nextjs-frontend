export interface EmailRecipient {
  email: string;
  name: string;
}

export interface EmailAttachment {
  id: string;
  name: string;
  contentType: string;
  size: number;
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
  isDraft: boolean;
  hasAttachments: boolean;
  attachments: EmailAttachment[];
  importance: "low" | "normal" | "high";
  receivedDateTime: string;
  sentDateTime: string;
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
}
