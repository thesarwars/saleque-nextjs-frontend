"use client";

import React, { useEffect } from "react";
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
  const { selectedConversation, loadingDetail, openConversation, markThreadUnread } = useMail();

  useEffect(() => {
    openConversation(conversationId, folder);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, folder]);

  const handleBack = () => {
    router.push(`/mail/${folder}`);
  };

  const wrapperClass =
    "flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-[#111111] md:m-4 md:rounded-2xl md:border border-border/60 dark:border-border/40 shadow-sm transition-all";

  if (loadingDetail) {
    return (
      <div className={`${wrapperClass} items-center justify-center min-h-[400px]`}>
        <div className="text-sm text-muted-foreground">Loading conversation...</div>
      </div>
    );
  }

  const conversation =
    selectedConversation && selectedConversation.id === conversationId ? selectedConversation : null;

  if (!conversation) {
    return (
      <div className={`${wrapperClass} items-center justify-center text-center min-h-[400px]`}>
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
    <div className={wrapperClass}>
      <ConversationDetail conversation={conversation} onBack={handleBack} onMarkUnread={markThreadUnread} />
    </div>
  );
};
export default MailConversationDetailContainer;
