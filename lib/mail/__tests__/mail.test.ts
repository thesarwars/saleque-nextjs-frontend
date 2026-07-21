/**
 * Unit tests for the mail lib layer (EPIC-28 / STORY-078 T3 + STORY-079 T6).
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/mail/__tests__/mail.test.ts
 *
 * Coverage:
 *  - routes.ts: MAIL_FOLDERS / MAIL_THREADS / MAIL_MESSAGES path constants
 *  - routes.ts: mailThreadsPath — query param construction (folder/q/read/page/page_size)
 *  - routes.ts: mailThreadPath / mailMessagePath / mailMessageReplyPath / mailMessageForwardPath — id interpolation
 *  - types.ts: toMessageUI / toConversationListItemUI / toConversationDetailUI mappers
 *  - types.ts: toMessageUI — isScheduled (folder === "scheduled") mapping (STORY-082 QA blocker fix)
 *  - types.ts: toLocalDatetimeInputValue — ISO -> datetime-local input conversion (STORY-082 QA blocker fix)
 *  - types.ts: toConversationListItemUI — folder-scoped last_snippet/last_scheduled_at/
 *    last_folder_message_count/last_from_name/last_has_attachments preferred
 *    unconditionally (not merely as an empty-denorm fallback) for scheduled,
 *    fully-binned, and partially-binned rows (STORY-078/082 QA fix)
 *  - types.ts: splitAddresses — recipient-string parsing
 *  - types.ts: MailComposeIn / MailReplyIn / MailForwardIn — request payload shapes
 *  - routes.ts/types.ts: MAIL_THREADS_BULK + MailThreadBulkIn/Out — list
 *    multi-select payload shape (folder-scoped action, delete-in-Bin = purge)
 *  - api.ts: AppApiError — code/status/message plumbing, instanceof Error
 */

import {
  MAIL_BIN_EMPTY,
  MAIL_FOLDERS,
  MAIL_MESSAGES,
  MAIL_THREADS,
  MAIL_THREADS_BULK,
  mailMessageForwardPath,
  mailMessagePath,
  mailMessageReplyPath,
  mailMessageRestorePath,
  mailThreadPath,
  mailThreadsPath,
} from "@/lib/mail/routes";

import {
  splitAddresses,
  toConversationDetailUI,
  toConversationListItemUI,
  toLocalDatetimeInputValue,
  toMessageUI,
  type MailBinEmptyOut,
  type MailComposeIn,
  type MailForwardIn,
  type MailMessageOut,
  type MailReplyIn,
  type MailThreadBulkIn,
  type MailThreadBulkOut,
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
  assertEq(MAIL_MESSAGES, "/mail/messages", "MAIL_MESSAGES");
}

{
  assert(!MAIL_FOLDERS.startsWith("/api"), "MAIL_FOLDERS does not start with /api");
  assert(!MAIL_THREADS.includes("internal"), "MAIL_THREADS has no /internal segment");
  assert(!MAIL_FOLDERS.includes("//"), "MAIL_FOLDERS has no double-slash");
  assert(!MAIL_MESSAGES.startsWith("/api"), "MAIL_MESSAGES does not start with /api");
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

// ─── routes.ts — mailThreadPath / mailMessagePath / reply / forward ───────────

console.log("\nroutes.ts — mailThreadPath / mailMessagePath / mailMessageReplyPath / mailMessageForwardPath\n");

{
  assertEq(mailThreadPath("abc-123"), "/mail/threads/abc-123", "mailThreadPath interpolates the id");
  assertEq(mailMessagePath("msg-456"), "/mail/messages/msg-456", "mailMessagePath interpolates the id");
  assertEq(
    mailMessageReplyPath("msg-456"),
    "/mail/messages/msg-456/reply",
    "mailMessageReplyPath interpolates the id"
  );
  assertEq(
    mailMessageForwardPath("msg-456"),
    "/mail/messages/msg-456/forward",
    "mailMessageForwardPath interpolates the id"
  );
  assert(!mailMessageReplyPath("x").includes("//"), "mailMessageReplyPath has no double-slash");
  assert(!mailMessageForwardPath("x").startsWith("/api"), "mailMessageForwardPath does not start with /api");
}

// ─── routes.ts — mailMessageRestorePath / MAIL_BIN_EMPTY (STORY-082) ──────────

console.log("\nroutes.ts — mailMessageRestorePath / MAIL_BIN_EMPTY\n");

{
  assertEq(
    mailMessageRestorePath("msg-456"),
    "/mail/messages/msg-456/restore",
    "mailMessageRestorePath interpolates the id"
  );
  assert(!mailMessageRestorePath("x").includes("//"), "mailMessageRestorePath has no double-slash");
  assert(!mailMessageRestorePath("x").startsWith("/api"), "mailMessageRestorePath does not start with /api");
  assertEq(MAIL_BIN_EMPTY, "/mail/bin/empty", "MAIL_BIN_EMPTY");
  assert(!MAIL_BIN_EMPTY.startsWith("/api"), "MAIL_BIN_EMPTY does not start with /api");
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
  send_error: null,
  scheduled_at: null,
  sent_at: "2026-07-01T10:00:00Z",
  received_at: "2026-07-01T10:00:05Z",
  created_at: "2026-07-01T10:00:05Z",
  deleted_at: null,
  purged_at: null,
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
  assertEq(ui.isImportant, false, "is_important mapped");
  assertEq(ui.isDraft, false, "folder 'inbox' -> isDraft false");
  assertEq(ui.isScheduled, false, "folder 'inbox' -> isScheduled false");
  assertEq(ui.hasAttachments, true, "has_attachments mapped");
  assertEq(ui.attachments.length, 1, "attachments mapped");
  assertEq(ui.attachments[0].contentType, "application/pdf", "attachment mime_type -> contentType");
  assertEq(ui.attachments[0].size, 2048, "attachment size_bytes -> size");
  assertEq(ui.attachments[0].url, "https://example.com/att-1", "attachment url mapped");
  assertEq(ui.attachmentsTruncated, false, "attachments_truncated absent -> defaults to false");
  assertEq(ui.importance, "high", "importance mapped");
  assertEq(ui.receivedDateTime, "2026-07-01T10:00:05Z", "received_at used for receivedDateTime");
  assertEq(ui.sentDateTime, "2026-07-01T10:00:00Z", "sent_at used for sentDateTime");
}

{
  // STORY-080: inbound persistence hit the storage quota and skipped files.
  const truncated = toMessageUI({ ...baseMessage, attachments_truncated: true });
  assertEq(truncated.attachmentsTruncated, true, "attachments_truncated true -> attachmentsTruncated true");
}

{
  // folder 'drafts' -> isDraft true
  const draft = toMessageUI({ ...baseMessage, folder: "drafts" });
  assertEq(draft.isDraft, true, "folder 'drafts' -> isDraft true");
  assertEq(draft.isScheduled, false, "folder 'drafts' -> isScheduled false");
}

{
  // STORY-082 QA blocker fix: folder 'scheduled' -> isScheduled true, isDraft
  // false — a scheduled message is neither an ordinary sent message nor a
  // draft, so ConversationDetail must branch on this (not isDraft) to hide
  // Reply/Forward and show Edit + Cancel-schedule instead.
  const scheduled = toMessageUI({
    id: "018f2f3a-7b1c-7e4d-8a2b-3c4d5e6f7a8b",
    thread_id: "018f2f3a-7b1c-7e4d-8a2b-3c4d5e6f7a8c",
    direction: "outbound",
    folder: "scheduled",
    from_name: "Me",
    from_email: "me@example.com",
    subject: "Quarterly update",
    body_html: "<p>Draft body</p>",
    body_text: "Draft body",
    snippet: "Draft body",
    is_read: true,
    is_important: false,
    has_attachments: false,
    importance: "normal",
    send_error: null,
    scheduled_at: "2026-08-01T09:00:00Z",
    sent_at: null,
    received_at: null,
    created_at: "2026-07-20T12:00:00Z",
    deleted_at: null,
    purged_at: null,
    to: [{ email: "someone@example.com", name: null }],
    cc: [],
    bcc: [],
    attachments: [],
  });
  assertEq(scheduled.isDraft, false, "folder 'scheduled' -> isDraft false");
  assertEq(scheduled.isScheduled, true, "folder 'scheduled' -> isScheduled true");
  assertEq(scheduled.scheduledAt, "2026-08-01T09:00:00Z", "folder 'scheduled' -> scheduledAt carried through");
}

{
  // T14 review: is_important true -> isImportant true
  const important = toMessageUI({ ...baseMessage, is_important: true });
  assertEq(important.isImportant, true, "is_important true -> isImportant true");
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

{
  // STORY-082: scheduled_at / deleted_at / purged_at pass through untouched
  assertEq(toMessageUI(baseMessage).scheduledAt, null, "scheduled_at null -> scheduledAt null");
  assertEq(toMessageUI(baseMessage).deletedAt, null, "deleted_at null -> deletedAt null");
  assertEq(toMessageUI(baseMessage).purgedAt, null, "purged_at null -> purgedAt null");

  const scheduled = toMessageUI({
    ...baseMessage,
    folder: "scheduled",
    scheduled_at: "2026-08-01T09:00:00Z",
  });
  assertEq(scheduled.scheduledAt, "2026-08-01T09:00:00Z", "scheduled_at mapped -> scheduledAt");
  assertEq(scheduled.isScheduled, true, "folder 'scheduled' -> isScheduled true");

  const binned = toMessageUI({ ...baseMessage, deleted_at: "2026-07-05T00:00:00Z" });
  assertEq(binned.deletedAt, "2026-07-05T00:00:00Z", "deleted_at mapped -> deletedAt");

  const purged = toMessageUI({
    ...baseMessage,
    deleted_at: "2026-07-05T00:00:00Z",
    purged_at: "2026-07-06T00:00:00Z",
  });
  assertEq(purged.purgedAt, "2026-07-06T00:00:00Z", "purged_at mapped -> purgedAt");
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
  last_from_name: "Jane Doe",
  last_from_email: "jane@example.com",
  last_has_attachments: true,
  last_snippet: "Hello there (folder-scoped)",
  last_scheduled_at: null,
  last_folder_message_count: 3,
};

{
  const ui = toConversationListItemUI(listItem, "inbox");
  assertEq(ui.id, "thread-1", "id mapped");
  assertEq(ui.topic, "Q3 numbers", "subject -> topic");
  assertEq(ui.folder, "inbox", "folder passed through from the fetch context");
  assertEq(ui.messages.length, 0, "list rows carry no per-message data");
  assertEq(ui.totalCount, 3, "last_folder_message_count -> totalCount");
  assertEq(ui.unreadCount, 2, "unread_count mapped");
  assertEq(ui.snippet, "Hello there (folder-scoped)", "last_snippet -> snippet, preferred over the stored snippet");
  assertEq(ui.lastMessageAt, "2026-07-01T10:00:05Z", "last_message_at mapped");
  assertEq(ui.fromDisplay, "Jane Doe", "last_from_name -> fromDisplay (T14 review)");
  assertEq(ui.hasAttachments, true, "last_has_attachments -> hasAttachments (T14 review)");
}

{
  // STORY-078/082 QA fix: last_snippet is preferred over the stored
  // thread-level snippet UNCONDITIONALLY (not merely as an empty-denorm
  // fallback) — it's the folder-scoped value, so it's the one that agrees
  // with the other last_* fields on the same row (sender, count, ...).
  const preferred = toConversationListItemUI(listItem, "sent");
  assertEq(preferred.snippet, "Hello there (folder-scoped)", "non-null snippet still prefers last_snippet");

  const noLastSnippet = toConversationListItemUI({ ...listItem, last_snippet: null }, "sent");
  assertEq(noLastSnippet.snippet, "Hello there", "null last_snippet falls back to the stored snippet");

  const noSnippetAtAll = toConversationListItemUI(
    { ...listItem, snippet: null, last_snippet: null },
    "sent"
  );
  assertEq(noSnippetAtAll.snippet, "", "both snippet and last_snippet null -> empty string");
}

{
  // T14 review: no display name on the latest live message -> falls back to email
  const noName = toConversationListItemUI({ ...listItem, last_from_name: null }, "inbox");
  assertEq(noName.fromDisplay, "jane@example.com", "last_from_name null falls back to last_from_email");
}

{
  // T14 review: thread has no live message matching the visibility predicate
  const noSender = toConversationListItemUI(
    { ...listItem, last_from_name: null, last_from_email: null, last_has_attachments: false },
    "inbox"
  );
  assertEq(noSender.fromDisplay, undefined, "no sender on the thread -> fromDisplay undefined");
  assertEq(noSender.hasAttachments, false, "last_has_attachments false -> hasAttachments false");
}

{
  // Finding 2 (STORY-082 QA fix): a Scheduled row now carries the real
  // future delivery time via last_scheduled_at, exposed on the mapped
  // Conversation as scheduledAt (rendered by EmailList's "Sends ..." label).
  const scheduledRow: MailThreadListItemOut = {
    ...listItem,
    id: "018f2f3a-7b1c-7e4d-8a2b-3c4d5e6f7a02",
    last_scheduled_at: "2026-07-28T14:30:00Z",
  };
  const ui = toConversationListItemUI(scheduledRow, "scheduled");
  assertEq(ui.scheduledAt, "2026-07-28T14:30:00Z", "last_scheduled_at -> scheduledAt (real delivery time)");
}

{
  // Sanity: a non-scheduled folder's row has no delivery time to carry.
  const ui = toConversationListItemUI({ ...listItem, last_scheduled_at: null }, "inbox");
  assertEq(ui.scheduledAt, null, "last_scheduled_at null -> scheduledAt null");
}

{
  // Finding 4 (STORY-082 QA fix): a fully-binned thread — recompute_thread_denorms
  // nulls thread.snippet and zeroes thread.message_count once no live message
  // remains — resolves every field from the folder-aware last_* set so a Bin
  // row still renders sender, count badge, snippet and paperclip (not subject
  // + date only).
  const binnedRow: MailThreadListItemOut = {
    id: "018f2f3a-7b1c-7e4d-8a2b-3c4d5e6f7a03",
    subject: "Old thread",
    snippet: null,
    last_message_at: "2026-07-10T08:00:00Z",
    message_count: 0,
    unread_count: 0,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-10T08:00:00Z",
    last_from_name: "Binned Sender",
    last_from_email: "binned@example.com",
    last_has_attachments: true,
    last_snippet: "Preview of the binned message",
    last_scheduled_at: null,
    last_folder_message_count: 2,
  };
  const ui = toConversationListItemUI(binnedRow, "bin");
  assertEq(ui.snippet, "Preview of the binned message", "binned thread: snippet resolves from last_snippet");
  assertEq(ui.totalCount, 2, "binned thread: totalCount resolves from last_folder_message_count");
  assertEq(ui.fromDisplay, "Binned Sender", "binned thread: fromDisplay resolves from folder-aware last_from_name");
  assertEq(ui.hasAttachments, true, "binned thread: hasAttachments resolves from folder-aware last_has_attachments");
}

{
  // QA fix (STORY-078/082): a PARTIALLY-binned thread — one message still
  // live elsewhere (e.g. Inbox) and one binned — viewed in Bin. Before the
  // fix, `snippet`/`totalCount` read the non-empty THREAD-LEVEL denorms
  // (which describe the live message, since it's the thread's overall
  // latest), while `fromDisplay`/`hasAttachments` already read the
  // folder-scoped `last_*` fields (which describe the binned message) — so
  // a Bin row mixed data from two different messages. Every field must now
  // resolve from the same folder-scoped last_* set and describe the SAME
  // (binned) message.
  const partiallyBinnedRow: MailThreadListItemOut = {
    id: "018f2f3a-7b1c-7e4d-8a2b-3c4d5e6f7a04",
    subject: "Mixed thread",
    // Thread-level denorms describe the still-live message (2 live + 1
    // binned -> message_count counts only the live ones, per mail_threads.md).
    snippet: "SECOND - stays LIVE",
    last_message_at: "2026-07-12T09:00:00Z",
    message_count: 2,
    unread_count: 0,
    created_at: "2026-07-01T08:00:00Z",
    updated_at: "2026-07-12T09:00:00Z",
    // Folder-scoped denorms (folder="bin") all describe the ONE binned message.
    last_from_name: "Alice",
    last_from_email: "alice@example.com",
    last_has_attachments: false,
    last_snippet: "FIRST - now in Bin",
    last_scheduled_at: null,
    last_folder_message_count: 1,
  };
  const ui = toConversationListItemUI(partiallyBinnedRow, "bin");
  assertEq(ui.fromDisplay, "Alice", "partially-binned: fromDisplay describes the binned message");
  assertEq(ui.snippet, "FIRST - now in Bin", "partially-binned: snippet describes the binned message, not the live one");
  assertEq(ui.totalCount, 1, "partially-binned: totalCount is the Bin-folder count (1), not the thread-wide count (2)");
}

{
  // A live-folder row now prefers last_folder_message_count/last_snippet
  // UNCONDITIONALLY, even though for an ordinary (non-binned, single-folder)
  // thread the folder-scoped and thread-level values happen to agree.
  const liveRow: MailThreadListItemOut = {
    ...listItem,
    message_count: 5,
    last_folder_message_count: 99,
    snippet: "Stored snippet",
    last_snippet: "Folder-scoped snippet",
  };
  const ui = toConversationListItemUI(liveRow, "inbox");
  assertEq(ui.totalCount, 99, "live row: last_folder_message_count is preferred, not the thread-wide message_count");
  assertEq(ui.snippet, "Folder-scoped snippet", "live row: last_snippet is preferred, not the stored snippet");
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

// ─── types.ts — splitAddresses ─────────────────────────────────────────────────

console.log("\ntypes.ts — splitAddresses\n");

{
  assertEq(
    splitAddresses("a@example.com, b@example.com").length,
    2,
    "comma-separated addresses split into two"
  );
  assertEq(
    splitAddresses("a@example.com; b@example.com")[1],
    "b@example.com",
    "semicolon separator also supported"
  );
  assertEq(splitAddresses("  a@example.com  ").length, 1, "surrounding whitespace trimmed, one address");
  assertEq(splitAddresses("  a@example.com  ")[0], "a@example.com", "trimmed address has no whitespace");
  assertEq(splitAddresses("a@example.com,,b@example.com").length, 2, "empty entries between separators dropped");
  assertEq(splitAddresses("").length, 0, "empty string -> empty array");
  assertEq(splitAddresses("   ").length, 0, "whitespace-only string -> empty array");
}

// ─── types.ts — toLocalDatetimeInputValue (STORY-082 QA blocker fix) ─────────
//
// ComposeWindow's schedule-send `datetime-local` input needs a local
// "YYYY-MM-DDTHH:mm" string; reopening a Scheduled message (`editDraft`)
// must convert its UTC `scheduledAt` through this same helper to seed that
// input, so it's asserted here as a pure, timezone-independent function of
// its `Date` argument's LOCAL getters (never UTC getters).

console.log("\ntypes.ts — toLocalDatetimeInputValue\n");

{
  const d = new Date(2026, 7, 1, 9, 0); // 2026-08-01 09:00 local, month is 0-indexed
  assertEq(toLocalDatetimeInputValue(d), "2026-08-01T09:00", "local date/time formatted as YYYY-MM-DDTHH:mm");
}

{
  // Single-digit month/day/hour/minute all zero-padded.
  const d = new Date(2026, 0, 5, 3, 7);
  assertEq(toLocalDatetimeInputValue(d), "2026-01-05T03:07", "month/day/hour/minute are zero-padded");
}

{
  // Round-trips through the LOCAL Date constructor, i.e. what
  // `new Date(isoString)` + this helper produces is re-parseable by a
  // `datetime-local` input (no timezone suffix, no seconds).
  const iso = "2026-08-01T09:00:00.000Z";
  const local = toLocalDatetimeInputValue(new Date(iso));
  assert(!local.includes("Z"), "no trailing Z / UTC marker — datetime-local inputs reject one");
  assert(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local), "matches the exact YYYY-MM-DDTHH:mm shape");
}

// ─── types.ts — compose/reply/forward request payload shapes (STORY-079) ──────

console.log("\ntypes.ts — MailComposeIn / MailReplyIn / MailForwardIn\n");

{
  const compose: MailComposeIn = {
    to: ["a@example.com"],
    cc: [],
    bcc: [],
    subject: "Hi",
    body_html: "<p>Hi</p>",
    draft: false,
  };
  assertEq(compose.draft, false, "MailComposeIn: draft=false for a real send");
  assert(compose.id === undefined, "MailComposeIn: id omitted for a brand-new compose");

  const draftEdit: MailComposeIn = {
    id: "draft-1",
    to: ["a@example.com"],
    cc: [],
    bcc: [],
    subject: "Hi",
    body_html: "<p>Hi</p>",
    draft: true,
  };
  assertEq(draftEdit.id, "draft-1", "MailComposeIn: id set re-saves the same draft row");
  assertEq(draftEdit.draft, true, "MailComposeIn: draft=true persists to Drafts without sending");
}

{
  const replyAll: MailReplyIn = { reply_all: true, body_html: "<p>Thanks</p>", draft: false };
  assertEq(replyAll.reply_all, true, "MailReplyIn: reply_all flag set");
  assert(
    !("to" in replyAll) && !("cc" in replyAll),
    "MailReplyIn: no client-supplied to/cc — recipients are server-computed"
  );
}

{
  const forward: MailForwardIn = {
    to: ["c@example.com"],
    cc: [],
    bcc: [],
    body_html: "<p>FYI</p>",
    draft: false,
  };
  assertEq(forward.to.length, 1, "MailForwardIn: caller-supplied recipients carried through");
}

{
  // STORY-082: schedule-send payload — draft=false + a future scheduled_at
  const scheduled: MailComposeIn = {
    to: ["a@example.com"],
    cc: [],
    bcc: [],
    subject: "Hi",
    body_html: "<p>Hi</p>",
    draft: false,
    scheduled_at: "2026-08-01T09:00:00.000Z",
  };
  assertEq(scheduled.draft, false, "MailComposeIn: schedule-send keeps draft=false");
  assertEq(
    scheduled.scheduled_at,
    "2026-08-01T09:00:00.000Z",
    "MailComposeIn: scheduled_at carries the future ISO datetime"
  );
}

// ─── types.ts — MailBinEmptyOut (STORY-082) ───────────────────────────────────

console.log("\ntypes.ts — MailBinEmptyOut\n");

{
  const empty: MailBinEmptyOut = { purged: 3 };
  assertEq(empty.purged, 3, "MailBinEmptyOut: purged count carried through");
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

{
  // STORY-079: no enabled SMTP setup -> 422 naming Settings, so the UI can
  // surface a link to /settings/email-accounts.
  const noSmtp = new AppApiError(
    "Configure outgoing mail in Settings → Email Account",
    "E_VALIDATION",
    422
  );
  assertEq(noSmtp.status, 422, "no-SMTP error: status 422");
  assert(noSmtp.message.includes("Settings"), "no-SMTP error: message names Settings for the CTA link");
}

{
  // STORY-079: invalid address in a field -> 422 naming the field.
  const badAddress = new AppApiError(
    "Invalid email address in 'to': 'not-an-email'",
    "E_VALIDATION",
    422
  );
  assertEq(badAddress.status, 422, "bad-address error: status 422");
  assert(badAddress.message.includes("'to'"), "bad-address error: message names the offending field");
  assert(!badAddress.message.includes("Settings"), "bad-address error: does not trigger the Settings CTA");
}

// ─── Bulk thread actions (list multi-select) ─────────────────────────────────

{
  assertEq(MAIL_THREADS_BULK, "/mail/threads/bulk", "MAIL_THREADS_BULK path constant");
  assert(
    MAIL_THREADS_BULK.startsWith(MAIL_THREADS),
    "MAIL_THREADS_BULK sits under the threads collection"
  );
  assert(
    !MAIL_THREADS_BULK.startsWith("/internal"),
    "MAIL_THREADS_BULK is BFF-relative (the proxy prepends /api/internal)"
  );
}

{
  // The folder the selection was made in travels with the request — the
  // backend applies each action only to that folder's messages.
  const payload: MailThreadBulkIn = {
    thread_ids: ["019f0000-0000-7000-8000-000000000001"],
    folder: "inbox",
    action: "read",
  };
  assertEq(payload.thread_ids.length, 1, "bulk payload: thread_ids carried");
  assertEq(payload.folder, "inbox", "bulk payload: folder carried");
  assertEq(payload.action, "read", "bulk payload: action carried");

  // Deleting a Bin selection is the delete-forever step of the same Bin
  // lifecycle the single-message DELETE follows — same action name, the
  // folder is what makes it a purge.
  const purge: MailThreadBulkIn = {
    thread_ids: ["019f0000-0000-7000-8000-000000000002"],
    folder: "bin",
    action: "delete",
  };
  assertEq(purge.action, "delete", "bulk purge: reuses the delete action");
  assertEq(purge.folder, "bin", "bulk purge: folder=bin is what makes it permanent");

  const result: MailThreadBulkOut = { threads: 2, messages: 3 };
  assertEq(result.threads, 2, "bulk result: threads matched");
  assertEq(result.messages, 3, "bulk result: messages changed");
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(`\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
