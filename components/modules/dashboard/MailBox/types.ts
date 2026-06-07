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
  messages: Message[];
  totalCount: number;
}
