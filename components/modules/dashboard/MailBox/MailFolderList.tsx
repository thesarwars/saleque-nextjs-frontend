"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MailHeader from "@/components/modules/dashboard/MailBox/MailHeader";
import EmailList from "@/components/modules/dashboard/MailBox/EmailList";
import NumberedPagination from "@/components/shared/NumberedPagination";
import useDebounce from "@/hooks/useDebounce";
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
    setSearchQuery,
    readFilter,
    setReadFilter,
    loadingList,
  } = useMail();

  // Sync the context's active folder to this route (server-side fetch owned by MailContext).
  useEffect(() => {
    setActiveFolder(folder);
  }, [folder, setActiveFolder]);

  // Local input state so typing doesn't fire a request per keystroke.
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 400);

  useEffect(() => {
    setSearchQuery(debouncedSearch);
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
        statusFilter={readFilter}
        onStatusFilterChange={setReadFilter}
      />
      <div className="flex-1 overflow-y-auto scrollbar-thin flex flex-col">
        {loadingList ? (
          <div className="flex-1 flex items-center justify-center py-16 text-sm text-muted-foreground">
            Loading emails...
          </div>
        ) : (
          <EmailList conversations={conversations} onConversationSelect={handleConversationSelect} />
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
