"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  Reply,
  Forward,
  Paperclip,
  User,
  MailOpen,
  Download,
  X,
  Send,
} from "lucide-react";
import { Conversation } from "./types";
import SafeHtml from "@/components/shared/safeHtml";
import RichTextEditor from "@/components/shared/RichTextEditor/RichTextEditor";
import { cn } from "@/lib/utils";

interface ConversationDetailProps {
  conversation: Conversation;
  onBack: () => void;
  onMarkUnread: () => void;
}

export const ConversationDetail = ({ conversation, onBack, onMarkUnread }: ConversationDetailProps) => {
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [activeForwardId, setActiveForwardId] = useState<string | null>(null);

  // Form states
  const [replyBody, setReplyBody] = useState("");
  const [forwardTo, setForwardTo] = useState("");
  const [forwardComment, setForwardComment] = useState("");

  // Sending/forwarding isn't wired to a backend endpoint yet (STORY-078 is a
  // read-only mailbox surface) — pending integration point for a later story.
  const handleReplySubmit = () => {
    if (!replyBody.trim()) return;
    toast.info("Replying isn't available yet — coming in a later Mailbox story.");
    setReplyBody("");
    setActiveReplyId(null);
  };

  const handleForwardSubmit = () => {
    if (!forwardTo.trim()) return;
    toast.info("Forwarding isn't available yet — coming in a later Mailbox story.");
    setForwardTo("");
    setForwardComment("");
    setActiveForwardId(null);
  };

  const formatMessageDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString([], {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white dark:bg-[#111111] transition-colors duration-200 overflow-hidden">
      {/* Navigation Header */}
      <div className="flex items-center justify-between gap-3 p-4 border-b border-border/60 dark:border-border/40 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onBack}
            className="p-1.5 rounded-lg hover:bg-muted dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm md:text-base font-bold text-foreground truncate max-w-[250px] md:max-w-none">
              {conversation.topic}
            </h2>
            <span className="text-[10px] text-muted-foreground">
              {conversation.messages.length} messages in this thread
            </span>
          </div>
        </div>
        <button
          onClick={onMarkUnread}
          title="Mark as unread"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground border border-border/60 dark:border-border/40 rounded-xl hover:bg-muted dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <MailOpen size={14} />
          <span className="hidden sm:inline">Mark as unread</span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {conversation.messages.map((message) => {
          const isReplying = activeReplyId === message.id;
          const isForwarding = activeForwardId === message.id;

          return (
            <div key={message.id} className="space-y-3">
              {/* Individual Message Card */}
              <div className="bg-muted/10 dark:bg-white/[0.02] border border-border/60 dark:border-border/40 rounded-2xl overflow-hidden p-4">
                {/* Header Profile + Actions */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      {message.from.name ? (
                        <span className="text-sm font-bold uppercase">
                          {message.from.name.charAt(0)}
                        </span>
                      ) : (
                        <User size={16} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-xs font-bold text-foreground">
                          {message.from.name || message.from.email}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          &lt;{message.from.email}&gt;
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        to: {message.toRecipients.map((r) => r.name || r.email).join(", ")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] text-muted-foreground hidden sm:inline">
                      {formatMessageDate(message.receivedDateTime)}
                    </span>
                    <button
                      onClick={() => {
                        setActiveForwardId(null);
                        setActiveReplyId(isReplying ? null : message.id);
                      }}
                      title="Reply"
                      className={cn(
                        "p-1.5 rounded-lg hover:bg-muted dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all cursor-pointer",
                        isReplying && "bg-blue-500/10 text-blue-500 dark:text-blue-400"
                      )}
                    >
                      <Reply size={14} />
                    </button>
                    <button
                      onClick={() => {
                        setActiveReplyId(null);
                        setActiveForwardId(isForwarding ? null : message.id);
                      }}
                      title="Forward"
                      className={cn(
                        "p-1.5 rounded-lg hover:bg-muted dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all cursor-pointer",
                        isForwarding && "bg-blue-500/10 text-blue-500 dark:text-blue-400"
                      )}
                    >
                      <Forward size={14} />
                    </button>
                  </div>
                </div>

                {/* HTML Message Body */}
                <div className="text-xs text-foreground/90 pl-1 sm:pl-12 leading-relaxed break-words prose dark:prose-invert max-w-none">
                  <SafeHtml html={message.body.content} />
                </div>

                {/* Attachments Section */}
                {message.hasAttachments && message.attachments.length > 0 && (
                  <div className="mt-6 border-t border-border/40 dark:border-border/20 pt-4 pl-1 sm:pl-12">
                    <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-muted-foreground">
                      <Paperclip size={14} />
                      <span>Attachments ({message.attachments.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {message.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between gap-3 bg-muted/40 dark:bg-white/[0.04] border border-border/50 dark:border-white/10 rounded-lg p-2 max-w-[240px] min-w-0"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold truncate text-foreground/80" title={att.name}>
                              {att.name}
                            </p>
                            <span className="text-[9px] text-muted-foreground">
                              {formatFileSize(att.size)}
                            </span>
                          </div>
                          <button
                            title="Download attachment"
                            className="p-1 hover:bg-muted dark:hover:bg-white/10 rounded text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                          >
                            <Download size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Inline Editor: Reply Box */}
              {isReplying && (
                <div className="bg-muted/10 dark:bg-white/[0.02] border border-border/60 dark:border-border/40 rounded-2xl p-4 sm:ml-12 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                      <Reply size={14} />
                      Reply to {message.from.name || message.from.email}
                    </span>
                    <button
                      onClick={() => setActiveReplyId(null)}
                      className="text-muted-foreground hover:text-foreground p-1 hover:bg-muted dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <RichTextEditor
                    value={replyBody}
                    onChange={setReplyBody}
                    placeholder="Write your reply..."
                    minHeight="120px"
                    showAttachments={true}
                  />
                  <div className="flex items-center justify-end gap-2 mt-3">
                    <button
                      onClick={() => setActiveReplyId(null)}
                      className="px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleReplySubmit}
                      className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm transition-colors cursor-pointer"
                    >
                      <Send size={12} />
                      <span>Send Reply</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Inline Editor: Forward Box */}
              {isForwarding && (
                <div className="bg-muted/10 dark:bg-white/[0.02] border border-border/60 dark:border-border/40 rounded-2xl p-4 sm:ml-12 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                      <Forward size={14} />
                      Forward this message
                    </span>
                    <button
                      onClick={() => setActiveForwardId(null)}
                      className="text-muted-foreground hover:text-foreground p-1 hover:bg-muted dark:hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                        To (Recipients)
                      </label>
                      <input
                        type="text"
                        value={forwardTo}
                        onChange={(e) => setForwardTo(e.target.value)}
                        placeholder="recipient@example.com (comma separated)"
                        className="block w-full px-3 py-1.5 text-xs bg-muted/40 dark:bg-muted/10 border border-border/60 dark:border-border/40 rounded-xl text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500/30"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                        Comment (Optional)
                      </label>
                      <RichTextEditor
                        value={forwardComment}
                        onChange={setForwardComment}
                        placeholder="Add comments here..."
                        minHeight="120px"
                        showAttachments={true}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-3">
                    <button
                      onClick={() => setActiveForwardId(null)}
                      className="px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleForwardSubmit}
                      className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm transition-colors cursor-pointer"
                    >
                      <Forward size={12} />
                      <span>Forward Message</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default ConversationDetail;
