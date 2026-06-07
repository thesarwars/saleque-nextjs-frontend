"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import ConversationDetail from "@/components/modules/dashboard/MailBox/ConversationDetail";
import { useMail } from "./MailContext";

interface MailConversationDetailContainerProps {
  folder: "inbox" | "sent" | "drafts" | "scheduled" | "important" | "bin";
  conversationId: string;
}

export const MailConversationDetailContainer = ({
  folder,
  conversationId,
}: MailConversationDetailContainerProps) => {
  const router = useRouter();
  const { conversations, markAsRead, deleteMessage, addReply, addForward } = useMail();

  const conversation = useMemo(() => {
    return conversations.find((c) => c.id === conversationId) || null;
  }, [conversations, conversationId]);

  useEffect(() => {
    if (conversationId) {
      markAsRead(conversationId);
    }
  }, [conversationId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleBack = () => {
    router.push(`/mail/${folder}`);
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white dark:bg-[#111111] md:m-4 md:rounded-2xl md:border border-border/60 dark:border-border/40 shadow-sm transition-all text-center min-h-[400px]">
        <div className="text-muted-foreground font-medium mb-1">Conversation not found</div>
        <button
          onClick={handleBack}
          className="mt-3 px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors cursor-pointer"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#111111] md:m-4 md:rounded-2xl md:border border-border/60 dark:border-border/40 shadow-sm transition-all">
      <ConversationDetail
        conversation={conversation}
        onBack={handleBack}
        onDeleteMessage={deleteMessage}
        onAddReply={addReply}
        onAddForward={addForward}
      />
    </div>
  );
};
export default MailConversationDetailContainer;
