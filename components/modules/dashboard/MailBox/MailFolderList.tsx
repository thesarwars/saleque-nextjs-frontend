"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Trash2 } from "lucide-react";
import MailHeader from "@/components/modules/dashboard/MailBox/MailHeader";
import EmailList from "@/components/modules/dashboard/MailBox/EmailList";
import NumberedPagination from "@/components/shared/NumberedPagination";
import useDebounce from "@/hooks/useDebounce";
import { cn } from "@/lib/utils";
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
    emptyBin,
  } = useMail();

  // "Click again to confirm" — mirrors the existing Empty Trash pattern
  // (components/modules/dashboard/Trash/TrashHeader.tsx), STORY-082.
  const [confirmingEmpty, setConfirmingEmpty] = useState(false);
  const handleEmptyBinClick = () => {
    if (!confirmingEmpty) {
      setConfirmingEmpty(true);
      return;
    }
    setConfirmingEmpty(false);
    emptyBin();
  };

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
      {folder === "bin" && total > 0 && (
        <div className="flex items-center justify-end px-4 py-2 border-b border-border/60 dark:border-border/40 shrink-0">
          <button
            onClick={handleEmptyBinClick}
            onBlur={() => setTimeout(() => setConfirmingEmpty(false), 200)}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap border",
              confirmingEmpty
                ? "bg-red-600 dark:bg-red-700 text-white border-red-600 dark:border-red-700"
                : "text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/20"
            )}
          >
            {confirmingEmpty ? <AlertTriangle size={13} /> : <Trash2 size={13} />}
            <span>{confirmingEmpty ? "Click again to confirm" : "Empty Bin"}</span>
          </button>
        </div>
      )}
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
