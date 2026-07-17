"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Conversation } from "./types";
import { getFolders, getThread, listThreads, patchMessage } from "@/lib/mail/api";
import {
  toConversationDetailUI,
  toConversationListItemUI,
  type FolderName,
  type MailFolderCountsOut,
  type ReadFilter,
} from "@/lib/mail/types";

const PAGE_SIZE = 20;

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

  // Compose — no send endpoint yet (STORY-078 is a read-only mailbox surface);
  // integration point pending a later Mailbox story.
  isComposeOpen: boolean;
  setIsComposeOpen: (open: boolean) => void;
  sendCompose: (data: { to: string; cc?: string; bcc?: string; subject: string; body: string }) => void;
}

const MailContext = createContext<MailContextProps | undefined>(undefined);

export const MailProvider = ({ children }: { children: React.ReactNode }) => {
  const [folderCounts, setFolderCounts] = useState<MailFolderCountsOut>(EMPTY_FOLDER_COUNTS);

  const [activeFolder, setActiveFolderState] = useState<FolderName>("inbox");
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQueryState] = useState("");
  const [readFilter, setReadFilterState] = useState<"all" | ReadFilter>("all");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [total, setTotal] = useState(0);
  const [loadingList, setLoadingList] = useState(false);

  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [isComposeOpen, setIsComposeOpen] = useState(false);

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
  }, [activeFolder, searchQuery, readFilter, page]);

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

  // ── Compose — pending integration (no send endpoint yet) ──────────────────
  const sendCompose = useCallback(() => {
    toast.info("Sending email isn't available yet — coming in a later Mailbox story.");
    setIsComposeOpen(false);
  }, []);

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
        isComposeOpen,
        setIsComposeOpen,
        sendCompose,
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
