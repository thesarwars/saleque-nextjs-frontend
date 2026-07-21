"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MailHeader from "@/components/modules/dashboard/MailBox/MailHeader";
import EmailList from "@/components/modules/dashboard/MailBox/EmailList";
import MailListToolbar from "@/components/modules/dashboard/MailBox/MailListToolbar";
import NumberedPagination from "@/components/shared/NumberedPagination";
import useDebounce from "@/hooks/useDebounce";
import type { MailBulkAction } from "@/lib/mail/types";
import { useMail } from "./MailContext";

interface MailFolderListProps {
  folder: "inbox" | "sent" | "drafts" | "scheduled" | "important" | "bin";
}

export const MailFolderList = ({ folder }: MailFolderListProps) => {
  const router = useRouter();
  const {
    setActiveFolder,
    conversations,
    total,
    page,
    totalPages,
    setPage,
    searchQuery,
    setSearchQuery,
    readFilter,
    setReadFilter,
    loadingList,
    emptyBin,
    bulkThreadAction,
  } = useMail();

  // ── Bulk multi-select (this page's rows only) ────────────────────────────
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds((prev) =>
      conversations.length > 0 && prev.size >= conversations.length
        ? new Set()
        : new Set(conversations.map((c) => c.id))
    );
  }, [conversations]);

  const clearSelection = useCallback(() => setSelectedIds(new Set()), []);

  // Any list re-fetch (folder / page / filter / search change, or the bump
  // that follows a mutation) invalidates the selection — the ids on screen
  // are no longer the ids that were ticked.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedIds(new Set());
  }, [conversations]);

  const handleBulkAction = useCallback(
    (action: MailBulkAction) => bulkThreadAction(Array.from(selectedIds), action),
    [bulkThreadAction, selectedIds]
  );

  // Sync the context's active folder to this route (server-side fetch owned by MailContext).
  useEffect(() => {
    setActiveFolder(folder);
  }, [folder, setActiveFolder]);

  // Local input state so typing doesn't fire a request per keystroke.
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 400);

  // Trimmed so the debounce and the Enter key (below) always apply the same
  // query — otherwise a trailing space would fire a second, identical fetch.
  useEffect(() => {
    setSearchQuery(debouncedSearch.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Reset the search box when the folder changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchInput("");
  }, [folder]);

  const handleConversationSelect = (id: string) => {
    router.push(`/mail/${folder}/${id}`);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#111111] md:m-4 md:rounded-2xl md:border border-border/60 dark:border-border/40 shadow-sm transition-all">
      <MailHeader
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={() => setSearchQuery(searchInput.trim())}
        statusFilter={readFilter}
        onStatusFilterChange={setReadFilter}
        loading={loadingList}
        appliedQuery={searchQuery}
        resultCount={total}
      />
      {!loadingList && conversations.length > 0 && (
        <MailListToolbar
          folder={folder}
          visibleCount={conversations.length}
          selectedCount={selectedIds.size}
          onToggleSelectAll={toggleSelectAll}
          onClearSelection={clearSelection}
          onBulkAction={handleBulkAction}
          showEmptyBin={total > 0}
          onEmptyBin={emptyBin}
        />
      )}
      <div className="flex-1 overflow-y-auto scrollbar-thin flex flex-col">
        {loadingList ? (
          <div className="flex-1 flex items-center justify-center py-16 text-sm text-muted-foreground">
            Loading emails...
          </div>
        ) : (
          <EmailList
            conversations={conversations}
            onConversationSelect={handleConversationSelect}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
          />
        )}
      </div>
      {!loadingList && totalPages > 1 && (
        <div className="flex flex-col items-center gap-2 py-4 border-t border-border/60 dark:border-border/40 shrink-0">
          <NumberedPagination page={page} totalPages={totalPages} onPageChange={setPage} disabled={loadingList} />
          <p className="text-[11px] text-muted-foreground">{total.toLocaleString()} total</p>
        </div>
      )}
    </div>
  );
};
export default MailFolderList;
