/**
 * Unit tests for the mail lib layer (EPIC-28 / STORY-078, T3).
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/mail/__tests__/mail.test.ts
 *
 * Coverage:
 *  - routes.ts: MAIL_FOLDERS / MAIL_THREADS path constants
 *  - routes.ts: mailThreadsPath — query param construction (folder/q/read/page/page_size)
 *  - routes.ts: mailThreadPath / mailMessagePath — id interpolation
 *  - types.ts: toMessageUI / toConversationListItemUI / toConversationDetailUI mappers
 *  - api.ts: AppApiError — code/status/message plumbing, instanceof Error
 */

import { MAIL_FOLDERS, MAIL_THREADS, mailMessagePath, mailThreadPath, mailThreadsPath } from "@/lib/mail/routes";

import {
  toConversationDetailUI,
  toConversationListItemUI,
  toMessageUI,
  type MailMessageOut,
  type MailThreadDetailOut,
  type MailThreadListItemOut,
} from "@/lib/mail/types";

import { AppApiError } from "@/lib/mail/api";

// ─── Minimal assertion helpers (mirrors lib/calendar/__tests__/calendar.test.ts) ─

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string): void {
  if (condition) {
    passed++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    console.error(`  FAIL  ${label}`);
  }
}

function assertEq<T>(a: T, b: T, label: string): void {
  assert(a === b, `${label} (expected ${JSON.stringify(b)}, got ${JSON.stringify(a)})`);
}

// ─── routes.ts — path constants ────────────────────────────────────────────────

console.log("\nroutes.ts — path constants\n");

{
  assertEq(MAIL_FOLDERS, "/mail/folders", "MAIL_FOLDERS");
  assertEq(MAIL_THREADS, "/mail/threads", "MAIL_THREADS");
}

{
  assert(!MAIL_FOLDERS.startsWith("/api"), "MAIL_FOLDERS does not start with /api");
  assert(!MAIL_THREADS.includes("internal"), "MAIL_THREADS has no /internal segment");
  assert(!MAIL_FOLDERS.includes("//"), "MAIL_FOLDERS has no double-slash");
}

// ─── routes.ts — mailThreadsPath (query param construction) ──────────────────

console.log("\nroutes.ts — mailThreadsPath\n");

{
  const path = mailThreadsPath({ folder: "inbox" });
  assertEq(path, "/mail/threads?folder=inbox&page=1&page_size=20", "defaults: page=1, page_size=20, no q/read");
}

{
  const path = mailThreadsPath({ folder: "sent", page: 3, page_size: 10 });
  assertEq(path, "/mail/threads?folder=sent&page=3&page_size=10", "explicit page/page_size override defaults");
}

{
  const path = mailThreadsPath({ folder: "inbox", q: "invoice", read: "unread", page: 2, page_size: 50 });
  const url = new URL(`https://x${path}`);
  assertEq(url.searchParams.get("folder"), "inbox", "q+read: folder param present");
  assertEq(url.searchParams.get("q"), "invoice", "q+read: q param present");
  assertEq(url.searchParams.get("read"), "unread", "q+read: read param present");
  assertEq(url.searchParams.get("page"), "2", "q+read: page param present");
  assertEq(url.searchParams.get("page_size"), "50", "q+read: page_size param present");
}

{
  const path = mailThreadsPath({ folder: "important", q: "" });
  assert(!path.includes("q="), "empty q string is omitted from the query string");
}

{
  const path = mailThreadsPath({ folder: "bin" });
  assert(!path.includes("read="), "absent read filter is omitted from the query string");
  assert(!path.startsWith("/api"), "mailThreadsPath does not start with /api");
  assert(!path.includes("//"), "mailThreadsPath has no double-slash");
}

// ─── routes.ts — mailThreadPath / mailMessagePath ─────────────────────────────

console.log("\nroutes.ts — mailThreadPath / mailMessagePath\n");

{
  assertEq(mailThreadPath("abc-123"), "/mail/threads/abc-123", "mailThreadPath interpolates the id");
  assertEq(mailMessagePath("msg-456"), "/mail/messages/msg-456", "mailMessagePath interpolates the id");
}

// ─── types.ts — toMessageUI ────────────────────────────────────────────────────

console.log("\ntypes.ts — toMessageUI\n");

const baseMessage: MailMessageOut = {
  id: "msg-1",
  thread_id: "thread-1",
  direction: "inbound",
  folder: "inbox",
  from_name: "Jane Doe",
  from_email: "jane@example.com",
  subject: "Q3 numbers",
  body_html: "<p>Hello</p>",
  body_text: "Hello",
  snippet: "Hello",
  is_read: false,
  is_important: false,
  has_attachments: true,
  importance: "high",
  scheduled_at: null,
  sent_at: "2026-07-01T10:00:00Z",
  received_at: "2026-07-01T10:00:05Z",
  created_at: "2026-07-01T10:00:05Z",
  to: [{ email: "me@example.com", name: "Me" }],
  cc: [],
  bcc: [],
  attachments: [
    {
      id: "att-1",
      organization_id: "org-1",
      workspace_id: "ws-1",
      uploaded_by: null,
      name: "report.pdf",
      mime_type: "application/pdf",
      size_bytes: 2048,
      storage_backend: "s3",
      source: "mail",
      is_temporary: false,
      attached_at: "2026-07-01T10:00:05Z",
      created_at: "2026-07-01T10:00:05Z",
      updated_at: "2026-07-01T10:00:05Z",
      url: "https://example.com/att-1",
    },
  ],
};

{
  const ui = toMessageUI(baseMessage);
  assertEq(ui.id, "msg-1", "id mapped");
  assertEq(ui.conversationId, "thread-1", "thread_id -> conversationId");
  assertEq(ui.from.name, "Jane Doe", "from_name used when present");
  assertEq(ui.from.email, "jane@example.com", "from_email mapped");
  assertEq(ui.toRecipients.length, 1, "to recipients mapped");
  assertEq(ui.ccRecipients, undefined, "empty cc -> undefined");
  assertEq(ui.body.contentType, "HTML", "body_html present -> contentType HTML");
  assertEq(ui.body.content, "<p>Hello</p>", "body_html used as content");
  assertEq(ui.isRead, false, "is_read mapped");
  assertEq(ui.isDraft, false, "folder 'inbox' -> isDraft false");
  assertEq(ui.hasAttachments, true, "has_attachments mapped");
  assertEq(ui.attachments.length, 1, "attachments mapped");
  assertEq(ui.attachments[0].contentType, "application/pdf", "attachment mime_type -> contentType");
  assertEq(ui.attachments[0].size, 2048, "attachment size_bytes -> size");
  assertEq(ui.importance, "high", "importance mapped");
  assertEq(ui.receivedDateTime, "2026-07-01T10:00:05Z", "received_at used for receivedDateTime");
  assertEq(ui.sentDateTime, "2026-07-01T10:00:00Z", "sent_at used for sentDateTime");
}

{
  // folder 'drafts' -> isDraft true
  const draft = toMessageUI({ ...baseMessage, folder: "drafts" });
  assertEq(draft.isDraft, true, "folder 'drafts' -> isDraft true");
}

{
  // no display name -> falls back to from_email
  const noName = toMessageUI({ ...baseMessage, from_name: null });
  assertEq(noName.from.name, "jane@example.com", "from_name null falls back to from_email");
}

{
  // no HTML body -> falls back to text, contentType Text
  const textOnly = toMessageUI({ ...baseMessage, body_html: null });
  assertEq(textOnly.body.contentType, "Text", "no body_html -> contentType Text");
  assertEq(textOnly.body.content, "Hello", "body_text used when body_html is null");
}

{
  // both bodies null -> empty content, no throw
  const empty = toMessageUI({ ...baseMessage, body_html: null, body_text: null });
  assertEq(empty.body.content, "", "both bodies null -> empty content");
}

{
  // unrecognized importance -> normalized to 'normal'
  const badImportance = toMessageUI({ ...baseMessage, importance: null });
  assertEq(badImportance.importance, "normal", "null importance normalized to 'normal'");
}

{
  // received_at absent -> falls back through sent_at
  const noReceived = toMessageUI({ ...baseMessage, received_at: null });
  assertEq(noReceived.receivedDateTime, "2026-07-01T10:00:00Z", "receivedDateTime falls back to sent_at");
}

{
  // cc present -> mapped, not undefined
  const withCc = toMessageUI({ ...baseMessage, cc: [{ email: "cc@example.com", name: null }] });
  assertEq(withCc.ccRecipients?.length, 1, "non-empty cc mapped");
  assertEq(withCc.ccRecipients?.[0].name, "cc@example.com", "cc recipient with null name falls back to email");
}

// ─── types.ts — toConversationListItemUI ──────────────────────────────────────

console.log("\ntypes.ts — toConversationListItemUI\n");

const listItem: MailThreadListItemOut = {
  id: "thread-1",
  subject: "Q3 numbers",
  snippet: "Hello there",
  last_message_at: "2026-07-01T10:00:05Z",
  message_count: 3,
  unread_count: 2,
  created_at: "2026-06-30T09:00:00Z",
  updated_at: "2026-07-01T10:00:05Z",
};

{
  const ui = toConversationListItemUI(listItem, "inbox");
  assertEq(ui.id, "thread-1", "id mapped");
  assertEq(ui.topic, "Q3 numbers", "subject -> topic");
  assertEq(ui.folder, "inbox", "folder passed through from the fetch context");
  assertEq(ui.messages.length, 0, "list rows carry no per-message data");
  assertEq(ui.totalCount, 3, "message_count -> totalCount");
  assertEq(ui.unreadCount, 2, "unread_count mapped");
  assertEq(ui.snippet, "Hello there", "snippet mapped");
  assertEq(ui.lastMessageAt, "2026-07-01T10:00:05Z", "last_message_at mapped");
}

{
  const noSnippet = toConversationListItemUI({ ...listItem, snippet: null }, "sent");
  assertEq(noSnippet.snippet, "", "null snippet -> empty string");
}

// ─── types.ts — toConversationDetailUI ────────────────────────────────────────

console.log("\ntypes.ts — toConversationDetailUI\n");

const detail: MailThreadDetailOut = {
  id: "thread-1",
  subject: "Q3 numbers",
  snippet: "Hello there",
  last_message_at: "2026-07-01T10:00:05Z",
  message_count: 1,
  unread_count: 1,
  messages: [baseMessage],
};

{
  const ui = toConversationDetailUI(detail, "important");
  assertEq(ui.id, "thread-1", "id mapped");
  assertEq(ui.folder, "important", "folder passed through");
  assertEq(ui.messages.length, 1, "messages mapped");
  assertEq(ui.messages[0].id, "msg-1", "nested message mapped via toMessageUI");
  assertEq(ui.unreadCount, 1, "unread_count mapped");
}

// ─── api.ts — AppApiError ─────────────────────────────────────────────────────

console.log("\napi.ts — AppApiError\n");

{
  const err = new AppApiError("Thread not found.", "E_NOT_FOUND", 404);
  assertEq(err.message, "Thread not found.", "message plumbed through");
  assertEq(err.code, "E_NOT_FOUND", "code plumbed through");
  assertEq(err.status, 404, "status plumbed through");
  assertEq(err.name, "AppApiError", "name is AppApiError");
  assert(err instanceof Error, "AppApiError is an instanceof Error");
  assert(err instanceof AppApiError, "instanceof AppApiError");
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(`\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
