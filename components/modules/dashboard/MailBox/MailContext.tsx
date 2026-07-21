"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Conversation, Message } from "./types";
import {
  AppApiError,
  bulkThreadAction as apiBulkThreadAction,
  composeMessage,
  deleteMessage as apiDeleteMessage,
  emptyBin as apiEmptyBin,
  forwardMessage,
  getFolders,
  getThread,
  listThreads,
  patchMessage,
  replyMessage,
  restoreMessage as apiRestoreMessage,
} from "@/lib/mail/api";
import {
  splitAddresses,
  toConversationDetailUI,
  toConversationListItemUI,
  toMessageUI,
  type FolderName,
  type MailBulkAction,
  type MailFolderCountsOut,
  type ReadFilter,
} from "@/lib/mail/types";

const PAGE_SIZE = 20;

/** Plain form shape ComposeWindow/ConversationDetail collect from their inputs. */
export interface ComposeFormData {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
}

/** Prefill handed to ComposeWindow when reopening an existing draft (STORY-079). */
export interface ComposeDraftPrefill extends ComposeFormData {
  id: string;
  threadId?: string;
  /** ISO datetime this message is scheduled to send — set when reopening a Scheduled-folder message for edit, so ComposeWindow seeds its schedule picker instead of opening blank (STORY-082). */
  scheduledAt?: string;
}

const EMPTY_FOLDER_COUNTS: MailFolderCountsOut = {
  inbox: { total: 0, unread: 0 },
  sent: { total: 0, unread: 0 },
  drafts: { total: 0, unread: 0 },
  scheduled: { total: 0, unread: 0 },
  important: { total: 0, unread: 0 },
  bin: { total: 0, unread: 0 },
};

interface MailContextProps {
  // Sidebar folder badges — live unread counts (GET /mail/folders).
  unreadCounts: Record<string, number>;

  // Active folder + numbered thread list (GET /mail/threads).
  activeFolder: FolderName;
  setActiveFolder: (folder: FolderName) => void;
  conversations: Conversation[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  setPage: (page: number) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  readFilter: "all" | ReadFilter;
  setReadFilter: (filter: "all" | ReadFilter) => void;
  loadingList: boolean;

  // Thread detail (GET /mail/threads/{id}) — opening marks unread messages read.
  selectedConversation: Conversation | null;
  loadingDetail: boolean;
  openConversation: (id: string, folder: FolderName) => void;
  markThreadUnread: () => void;
  /** PATCH /mail/messages/{id} — toggle a single message's Important flag; refreshes the sidebar Important count. */
  toggleImportant: (messageId: string, next: boolean) => void;

  // Compose / reply / forward / drafts — live, via the owner's SMTP setup (STORY-079).
  isComposeOpen: boolean;
  setIsComposeOpen: (open: boolean) => void;
  /** Non-null while editing an existing draft; bumps `composeToken` when it changes. */
  composePrefill: ComposeDraftPrefill | null;
  /** Bumped every time compose opens fresh (blank or prefilled) — ComposeWindow resets its local state on change. */
  composeToken: number;
  /** Opens the compose window pre-filled with an existing draft message's fields. */
  editDraft: (message: Message) => void;
  /** POST /mail/messages (draft=false) — send now, or schedule when `opts.scheduledAt` (future ISO datetime) is set (STORY-082). */
  sendCompose: (
    data: ComposeFormData,
    opts?: { id?: string; threadId?: string; scheduledAt?: string }
  ) => Promise<{ success: boolean; draftId?: string }>;
  /** POST /mail/messages (draft=true) — save/update a draft in place. */
  saveDraft: (data: ComposeFormData, opts?: { id?: string; threadId?: string }) => Promise<string | undefined>;
  /** Cancel-schedule (STORY-082) — reuses the `saveDraft` (draft=true, same id) path to move a Scheduled message back to Drafts before it sends. */
  cancelSchedule: (message: Message) => Promise<void>;
  /** POST /mail/messages/{id}/reply — appends the sent reply to the open thread on success. */
  addReply: (messageId: string, data: { reply_all: boolean; body_html: string }) => Promise<boolean>;
  /** POST /mail/messages/{id}/forward — appends the sent forward to the open thread on success. */
  addForward: (messageId: string, data: { to: string[]; body_html: string }) => Promise<boolean>;

  // Bin lifecycle — STORY-082. Always server-driven: every action refetches
  // folder counts + the active list + the open thread, never patches state
  // optimistically in memory.
  /** DELETE /mail/messages/{id} — not yet binned -> moves to Bin; already binned -> delete-forever (idempotent). */
  deleteMessage: (messageId: string) => Promise<void>;
  /** POST /mail/messages/{id}/restore — restores a binned message to its original folder. */
  restoreMessage: (messageId: string) => Promise<void>;
  /** POST /mail/bin/empty — purges every one of the caller's binned messages. */
  emptyBin: () => Promise<void>;

  /**
   * POST /mail/threads/bulk — list-view multi-select: applies one action to
   * every selected thread's messages within the ACTIVE folder. Server-driven
   * like the Bin lifecycle above: refetches counts + the list rather than
   * patching state in memory.
   */
  bulkThreadAction: (threadIds: string[], action: MailBulkAction) => Promise<void>;
}

/** Toast copy for a completed bulk action over *count* conversations. */
function bulkActionToast(action: MailBulkAction, count: number, folder: FolderName): string {
  const label = `${count} conversation${count === 1 ? "" : "s"}`;
  switch (action) {
    case "read":
      return `Marked ${label} as read`;
    case "unread":
      return `Marked ${label} as unread`;
    case "important":
      return `Flagged ${label} as important`;
    case "not_important":
      return `Removed ${label} from Important`;
    case "restore":
      return `Restored ${label}`;
    case "delete":
      // Inside the Bin the selection is already binned, so DELETE purges it.
      return folder === "bin" ? `Deleted ${label} forever` : `Moved ${label} to Bin`;
  }
}

const MailContext = createContext<MailContextProps | undefined>(undefined);

export const MailProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const [folderCounts, setFolderCounts] = useState<MailFolderCountsOut>(EMPTY_FOLDER_COUNTS);

  const [activeFolder, setActiveFolderState] = useState<FolderName>("inbox");
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQueryState] = useState("");
  const [readFilter, setReadFilterState] = useState<"all" | ReadFilter>("all");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [total, setTotal] = useState(0);
  const [loadingList, setLoadingList] = useState(false);
  // Bumped after any send/reply/forward/draft-save so the numbered list re-fetches.
  const [listVersion, setListVersion] = useState(0);
  const bumpListVersion = useCallback(() => setListVersion((v) => v + 1), []);

  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [isComposeOpenRaw, setIsComposeOpenRaw] = useState(false);
  const [composePrefill, setComposePrefill] = useState<ComposeDraftPrefill | null>(null);
  const [composeToken, setComposeToken] = useState(0);

  // A plain open (FAB/sidebar) always starts a blank compose — clear any
  // leftover draft prefill and bump the token so ComposeWindow resets its
  // fields. `editDraft` (below) sets the prefill itself and opens directly.
  const setIsComposeOpen = useCallback((open: boolean) => {
    if (open) {
      setComposePrefill(null);
      setComposeToken((t) => t + 1);
    }
    setIsComposeOpenRaw(open);
  }, []);

  const editDraft = useCallback((message: Message) => {
    setComposePrefill({
      id: message.id,
      threadId: message.conversationId,
      to: message.toRecipients.map((r) => r.email).join(", "),
      cc: message.ccRecipients?.map((r) => r.email).join(", "),
      bcc: message.bccRecipients?.map((r) => r.email).join(", "),
      subject: message.subject,
      body: message.body.content,
      // STORY-082: also reopens a Scheduled message — seeds ComposeWindow's
      // schedule picker so it can be rescheduled, or cleared + discarded
      // back to Drafts. `undefined` for an ordinary draft (never scheduled).
      scheduledAt: message.scheduledAt ?? undefined,
    });
    setComposeToken((t) => t + 1);
    setIsComposeOpenRaw(true);
  }, []);

  // ── Compose/reply/forward error surface — 422 "no SMTP" links to Settings ─
  const handleComposeError = useCallback(
    (err: unknown) => {
      if (err instanceof AppApiError) {
        if (err.message.includes("Settings")) {
          toast.error(err.message, {
            action: { label: "Open settings", onClick: () => router.push("/settings/email-accounts") },
          });
          return;
        }
        toast.error(err.message);
        return;
      }
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    },
    [router]
  );

  // ── Folder counts (sidebar badges) ────────────────────────────────────────
  const refetchFolderCounts = useCallback(() => {
    getFolders()
      .then(setFolderCounts)
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to load folder counts"));
  }, []);

  useEffect(() => {
    refetchFolderCounts();
  }, [refetchFolderCounts]);

  const unreadCounts = useMemo(
    () => ({
      inbox: folderCounts.inbox.unread,
      sent: folderCounts.sent.unread,
      drafts: folderCounts.drafts.unread,
      scheduled: folderCounts.scheduled.unread,
      important: folderCounts.important.unread,
      bin: folderCounts.bin.unread,
    }),
    [folderCounts]
  );

  // ── Active folder / filters — any change resets to page 1 ────────────────
  const setActiveFolder = useCallback((folder: FolderName) => {
    setActiveFolderState(folder);
    setPage(1);
  }, []);

  const setSearchQuery = useCallback((q: string) => {
    setSearchQueryState(q);
    setPage(1);
  }, []);

  const setReadFilter = useCallback((filter: "all" | ReadFilter) => {
    setReadFilterState(filter);
    setPage(1);
  }, []);

  // ── Numbered thread list for the active folder ────────────────────────────
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingList(true);
    listThreads({
      folder: activeFolder,
      q: searchQuery || undefined,
      read: readFilter === "all" ? undefined : readFilter,
      page,
      page_size: PAGE_SIZE,
    })
      .then((res) => {
        if (cancelled) return;
        setConversations(res.items.map((item) => toConversationListItemUI(item, activeFolder)));
        setTotal(res.total);
      })
      .catch((err) => {
        if (cancelled) return;
        toast.error(err instanceof Error ? err.message : "Failed to load emails");
        setConversations([]);
        setTotal(0);
      })
      .finally(() => {
        if (!cancelled) setLoadingList(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeFolder, searchQuery, readFilter, page, listVersion]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // ── Thread detail — fetch + mark-read on open ─────────────────────────────
  const openConversation = useCallback(
    (id: string, folder: FolderName) => {
      setLoadingDetail(true);
      setSelectedConversation(null);
      getThread(id)
        .then(async (detail) => {
          const mapped = toConversationDetailUI(detail, folder);
          setSelectedConversation(mapped);
          setLoadingDetail(false);

          const unread = mapped.messages.filter((m) => !m.isRead);
          if (unread.length === 0) return;
          try {
            await Promise.all(unread.map((m) => patchMessage(m.id, { is_read: true })));
            setSelectedConversation((prev) =>
              prev && prev.id === id
                ? { ...prev, messages: prev.messages.map((m) => ({ ...m, isRead: true })), unreadCount: 0 }
                : prev
            );
            refetchFolderCounts();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed to mark messages as read");
          }
        })
        .catch((err) => {
          toast.error(err instanceof Error ? err.message : "Failed to load conversation");
          setSelectedConversation(null);
          setLoadingDetail(false);
        });
    },
    [refetchFolderCounts]
  );

  const markThreadUnread = useCallback(() => {
    const current = selectedConversation;
    if (!current || current.messages.length === 0) return;
    const last = current.messages[current.messages.length - 1];
    patchMessage(last.id, { is_read: false })
      .then(() => {
        setSelectedConversation((prev) =>
          prev && prev.id === current.id
            ? {
                ...prev,
                messages: prev.messages.map((m) => (m.id === last.id ? { ...m, isRead: false } : m)),
                unreadCount: prev.unreadCount + (last.isRead ? 1 : 0),
              }
            : prev
        );
        refetchFolderCounts();
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to mark thread as unread"));
  }, [selectedConversation, refetchFolderCounts]);

  // ── Important toggle — PATCH /mail/messages/{id} (T14 review) ─────────────
  const toggleImportant = useCallback(
    (messageId: string, next: boolean) => {
      patchMessage(messageId, { is_important: next })
        .then(() => {
          setSelectedConversation((prev) =>
            prev
              ? {
                  ...prev,
                  messages: prev.messages.map((m) =>
                    m.id === messageId ? { ...m, isImportant: next } : m
                  ),
                }
              : prev
          );
          refetchFolderCounts();
        })
        .catch((err) => toast.error(err instanceof Error ? err.message : "Failed to update importance"));
    },
    [refetchFolderCounts]
  );

  // ── Refresh the open thread in place — server response is always the
  //    source of truth; used after a mutation that can change the open
  //    thread's state (e.g. compose re-sending an existing scheduled message
  //    in place with a new `scheduled_at`) so the detail view doesn't go
  //    stale until the thread is reopened.
  const refreshSelectedConversation = useCallback(() => {
    if (!selectedConversation) return;
    const { id, folder } = selectedConversation;
    getThread(id)
      .then((detail) => {
        setSelectedConversation((prev) => (prev && prev.id === id ? toConversationDetailUI(detail, folder) : prev));
      })
      .catch(() => {
        // Non-fatal — the mutation itself already succeeded; the open thread
        // just stays at its last known state until the next navigation.
      });
  }, [selectedConversation]);

  // ── Compose — POST /mail/messages (STORY-079) ─────────────────────────────
  const sendCompose = useCallback(
    async (
      data: ComposeFormData,
      opts?: { id?: string; threadId?: string; scheduledAt?: string }
    ): Promise<{ success: boolean; draftId?: string }> => {
      try {
        const result = await composeMessage({
          id: opts?.id,
          to: splitAddresses(data.to),
          cc: splitAddresses(data.cc ?? ""),
          bcc: splitAddresses(data.bcc ?? ""),
          subject: data.subject,
          body_html: data.body,
          thread_id: opts?.threadId,
          draft: false,
          scheduled_at: opts?.scheduledAt,
        });
        refetchFolderCounts();
        bumpListVersion();
        refreshSelectedConversation();
        if (result.folder === "scheduled") {
          // STORY-082: lands in Scheduled until the sweep fires it — never sent immediately.
          toast.success(
            result.scheduled_at
              ? `Scheduled — will send ${new Date(result.scheduled_at).toLocaleString()}`
              : "Scheduled to send"
          );
          return { success: true };
        }
        if (result.folder !== "sent") {
          // SMTP send failed — the backend persisted it to Drafts instead of losing it.
          toast.error(
            result.send_error
              ? `Couldn't send — saved to Drafts: ${result.send_error}`
              : "Couldn't send — saved to Drafts."
          );
          return { success: false, draftId: result.id };
        }
        toast.success("Message sent");
        return { success: true };
      } catch (err) {
        handleComposeError(err);
        return { success: false, draftId: opts?.id };
      }
    },
    [refetchFolderCounts, bumpListVersion, refreshSelectedConversation, handleComposeError]
  );

  // ── Drafts — POST /mail/messages with draft: true (STORY-079) ────────────
  const saveDraft = useCallback(
    async (data: ComposeFormData, opts?: { id?: string; threadId?: string }): Promise<string | undefined> => {
      try {
        const result = await composeMessage({
          id: opts?.id,
          to: splitAddresses(data.to),
          cc: splitAddresses(data.cc ?? ""),
          bcc: splitAddresses(data.bcc ?? ""),
          subject: data.subject,
          body_html: data.body,
          thread_id: opts?.threadId,
          draft: true,
        });
        refetchFolderCounts();
        bumpListVersion();
        toast.success("Saved to Drafts");
        return result.id;
      } catch (err) {
        handleComposeError(err);
        return opts?.id;
      }
    },
    [refetchFolderCounts, bumpListVersion, handleComposeError]
  );

  // ── Reply — POST /mail/messages/{id}/reply (STORY-079) ────────────────────
  const addReply = useCallback(
    async (messageId: string, data: { reply_all: boolean; body_html: string }): Promise<boolean> => {
      try {
        const result = await replyMessage(messageId, {
          reply_all: data.reply_all,
          body_html: data.body_html,
          draft: false,
        });
        refetchFolderCounts();
        bumpListVersion();
        if (result.folder !== "sent") {
          toast.error(
            result.send_error
              ? `Couldn't send reply — saved to Drafts: ${result.send_error}`
              : "Couldn't send reply — saved to Drafts."
          );
          return false;
        }
        setSelectedConversation((prev) =>
          prev
            ? { ...prev, messages: [...prev.messages, toMessageUI(result)], totalCount: prev.totalCount + 1 }
            : prev
        );
        toast.success("Reply sent");
        return true;
      } catch (err) {
        handleComposeError(err);
        return false;
      }
    },
    [refetchFolderCounts, bumpListVersion, handleComposeError]
  );

  // ── Forward — POST /mail/messages/{id}/forward (STORY-079) ────────────────
  const addForward = useCallback(
    async (messageId: string, data: { to: string[]; body_html: string }): Promise<boolean> => {
      try {
        const result = await forwardMessage(messageId, {
          to: data.to,
          cc: [],
          bcc: [],
          body_html: data.body_html,
          draft: false,
        });
        refetchFolderCounts();
        bumpListVersion();
        if (result.folder !== "sent") {
          toast.error(
            result.send_error
              ? `Couldn't send forward — saved to Drafts: ${result.send_error}`
              : "Couldn't send forward — saved to Drafts."
          );
          return false;
        }
        setSelectedConversation((prev) =>
          prev
            ? { ...prev, messages: [...prev.messages, toMessageUI(result)], totalCount: prev.totalCount + 1 }
            : prev
        );
        toast.success("Message forwarded");
        return true;
      } catch (err) {
        handleComposeError(err);
        return false;
      }
    },
    [refetchFolderCounts, bumpListVersion, handleComposeError]
  );

  // ── Bin lifecycle — DELETE/RESTORE /mail/messages/{id}, POST /mail/bin/empty
  //    (STORY-082). No optimistic in-memory patch: every action refetches
  //    folder counts, bumps the numbered list (existing `listVersion` effect
  //    re-fetches from the server), and re-fetches the open thread in place
  //    (`refreshSelectedConversation`, defined above) — the server response
  //    is always the source of truth.
  const deleteMessage = useCallback(
    async (messageId: string) => {
      try {
        const result = await apiDeleteMessage(messageId);
        refetchFolderCounts();
        bumpListVersion();
        refreshSelectedConversation();
        toast.success(result.purged_at ? "Deleted forever" : "Moved to Bin");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to delete message");
      }
    },
    [refetchFolderCounts, bumpListVersion, refreshSelectedConversation]
  );

  const restoreMessage = useCallback(
    async (messageId: string) => {
      try {
        await apiRestoreMessage(messageId);
        refetchFolderCounts();
        bumpListVersion();
        refreshSelectedConversation();
        toast.success("Message restored");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to restore message");
      }
    },
    [refetchFolderCounts, bumpListVersion, refreshSelectedConversation]
  );

  const emptyBin = useCallback(async () => {
    try {
      const result = await apiEmptyBin();
      refetchFolderCounts();
      bumpListVersion();
      refreshSelectedConversation();
      toast.success(result.purged > 0 ? `Purged ${result.purged} message${result.purged === 1 ? "" : "s"}` : "Bin is already empty");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to empty Bin");
    }
  }, [refetchFolderCounts, bumpListVersion, refreshSelectedConversation]);

  // ── Bulk thread actions — POST /mail/threads/bulk (list multi-select) ────
  //    Same server-driven contract as the Bin lifecycle above: refetch
  //    counts, bump the list, refresh the open thread — never an optimistic
  //    in-memory patch. The action always applies within `activeFolder`, so
  //    deleting an Inbox selection leaves the same threads' Sent copies
  //    alone (the backend scopes by folder for exactly this reason).
  const bulkThreadAction = useCallback(
    async (threadIds: string[], action: MailBulkAction) => {
      if (threadIds.length === 0) return;
      try {
        const result = await apiBulkThreadAction({
          thread_ids: threadIds,
          folder: activeFolder,
          action,
        });
        refetchFolderCounts();
        bumpListVersion();
        refreshSelectedConversation();
        if (result.threads === 0) {
          // Every selected id matched nothing server-side — the list page is
          // stale (already moved/purged elsewhere); the refetch above fixes it.
          toast("Nothing to update — the list was out of date");
          return;
        }
        toast.success(bulkActionToast(action, result.threads, activeFolder));
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Bulk action failed");
      }
    },
    [activeFolder, refetchFolderCounts, bumpListVersion, refreshSelectedConversation]
  );

  // ── Cancel-schedule — STORY-082. Reuses `saveDraft`'s existing draft=true
  //    save-in-place path (same message id) rather than a new API call —
  //    that already POSTs /mail/messages with `draft: true`, which wins over
  //    `scheduled_at` server-side and moves the row back to Drafts. Folder
  //    counts / the numbered list / compose-error surfacing are all already
  //    handled inside `saveDraft`; this just also re-fetches the open thread
  //    so a message shown from the Scheduled folder reflects the move.
  const cancelSchedule = useCallback(
    async (message: Message) => {
      await saveDraft(
        {
          to: message.toRecipients.map((r) => r.email).join(", "),
          cc: message.ccRecipients?.map((r) => r.email).join(", "),
          bcc: message.bccRecipients?.map((r) => r.email).join(", "),
          subject: message.subject,
          body: message.body.content,
        },
        { id: message.id, threadId: message.conversationId }
      );
      refreshSelectedConversation();
    },
    [saveDraft, refreshSelectedConversation]
  );

  return (
    <MailContext.Provider
      value={{
        unreadCounts,
        activeFolder,
        setActiveFolder,
        conversations,
        total,
        page,
        pageSize: PAGE_SIZE,
        totalPages,
        setPage,
        searchQuery,
        setSearchQuery,
        readFilter,
        setReadFilter,
        loadingList,
        selectedConversation,
        loadingDetail,
        openConversation,
        markThreadUnread,
        toggleImportant,
        isComposeOpen: isComposeOpenRaw,
        setIsComposeOpen,
        composePrefill,
        composeToken,
        editDraft,
        sendCompose,
        saveDraft,
        cancelSchedule,
        addReply,
        addForward,
        deleteMessage,
        restoreMessage,
        emptyBin,
        bulkThreadAction,
      }}
    >
      {children}
    </MailContext.Provider>
  );
};

export const useMail = () => {
  const context = useContext(MailContext);
  if (!context) {
    throw new Error("useMail must be used within a MailProvider");
  }
  return context;
};
