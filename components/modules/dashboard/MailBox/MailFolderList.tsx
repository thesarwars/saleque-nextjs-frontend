"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Conversation, Message } from "./types";
import MailHeader from "@/components/modules/dashboard/MailBox/MailHeader";
import EmailList from "@/components/modules/dashboard/MailBox/EmailList";
import { useMail } from "./MailContext";

interface MailFolderListProps {
  folder: "inbox" | "sent" | "drafts" | "scheduled" | "important" | "bin";
}

export const MailFolderList = ({ folder }: MailFolderListProps) => {
  const router = useRouter();
  const { conversations } = useMail();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "read" | "unread">("all");

  // Filtered Conversations
  const filteredConversations = useMemo(() => {
    return conversations.filter((conv: Conversation) => {
      // 1. Check Folder
      if (conv.folder !== folder) return false;

      // 2. Check Read/Unread filter
      const hasUnread = conv.messages.some((m: Message) => !m.isRead);
      if (statusFilter === "unread" && !hasUnread) return false;
      if (statusFilter === "read" && hasUnread) return false;

      // 3. Search Query Check
      if (searchQuery.trim() !== "") {
        const query = searchQuery.toLowerCase();
        const matchesTopic = conv.topic.toLowerCase().includes(query);
        const matchesMessages = conv.messages.some(
          (m: Message) =>
            m.from.name.toLowerCase().includes(query) ||
            m.from.email.toLowerCase().includes(query) ||
            m.bodyPreview.toLowerCase().includes(query) ||
            m.body.content.toLowerCase().includes(query)
        );
        return matchesTopic || matchesMessages;
      }

      return true;
    });
  }, [conversations, folder, statusFilter, searchQuery]);

  const handleConversationSelect = (id: string) => {
    router.push(`/mail/${folder}/${id}`);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#111111] md:m-4 md:rounded-2xl md:border border-border/60 dark:border-border/40 shadow-sm transition-all">
      <MailHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <EmailList
          conversations={filteredConversations}
          onConversationSelect={handleConversationSelect}
        />
      </div>
    </div>
  );
};
export default MailFolderList;
