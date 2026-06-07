"use client";

import React from "react";
import { Paperclip, AlertCircle } from "lucide-react";
import { Conversation } from "./types";
import { cn } from "@/lib/utils";

interface EmailListProps {
  conversations: Conversation[];
  onConversationSelect: (id: string) => void;
}

const formatMailDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const now = new Date();
  
  // If today, show time
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  
  // If this year, show Month Day
  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
  
  // Else show year
  return date.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
};

export const EmailList = ({ conversations, onConversationSelect }: EmailListProps) => {
  if (conversations.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-[#111111] transition-colors duration-200 min-h-[400px]">
        <div className="text-muted-foreground font-medium mb-1">No emails found</div>
        <p className="text-xs text-muted-foreground max-w-xs">
          Try adjusting your filters or search keywords to find what you are looking for.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto divide-y divide-border/40 bg-white dark:bg-[#111111] transition-colors duration-200 scrollbar-thin">
      {conversations.map((conv) => {
        // Find latest message for preview details
        const latestMessage = conv.messages[conv.messages.length - 1];
        if (!latestMessage) return null;

        // Check if there are any unread messages in the thread
        const hasUnread = conv.messages.some((msg) => !msg.isRead);

        return (
          <div
            key={conv.id}
            onClick={() => onConversationSelect(conv.id)}
            className={cn(
              "flex flex-col md:flex-row md:items-center justify-between gap-2 px-4 py-3 cursor-pointer hover:bg-muted/30 dark:hover:bg-muted/10 transition-colors duration-150 relative border-l-2",
              hasUnread
                ? "border-l-blue-500 bg-blue-50/10 dark:bg-blue-950/5"
                : "border-l-transparent"
            )}
          >
            {/* Sender and Importance */}
            <div className="flex items-center gap-2 md:w-1/4 shrink-0">
              {latestMessage.importance === "high" && (
                <span title="High Priority" className="shrink-0 flex items-center">
                  <AlertCircle size={14} className="text-red-500" />
                </span>
              )}
              <span
                className={cn(
                  "text-xs truncate",
                  hasUnread
                    ? "font-bold text-foreground"
                    : "font-medium text-muted-foreground"
                )}
              >
                {latestMessage.from.name || latestMessage.from.email}
              </span>
              {conv.totalCount > 1 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted dark:bg-white/10 text-muted-foreground font-semibold shrink-0">
                  {conv.totalCount}
                </span>
              )}
            </div>

            {/* Subject and Preview Text */}
            <div className="flex-1 min-w-0 md:px-4">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span
                  className={cn(
                    "text-xs truncate block max-w-full",
                    hasUnread ? "font-bold text-foreground" : "font-semibold text-foreground/80"
                  )}
                >
                  {conv.topic}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground truncate leading-relaxed">
                {latestMessage.bodyPreview}
              </p>
            </div>

            {/* Date and Icons Strip */}
            <div className="flex items-center justify-between md:justify-end gap-3 shrink-0 self-end md:self-center">
              {latestMessage.hasAttachments && (
                <Paperclip size={13} className="text-muted-foreground shrink-0" />
              )}
              <span
                className={cn(
                  "text-[10px] whitespace-nowrap",
                  hasUnread
                    ? "font-bold text-blue-600 dark:text-blue-400"
                    : "text-muted-foreground"
                )}
              >
                {formatMailDate(latestMessage.receivedDateTime)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
export default EmailList;
