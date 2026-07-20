"use client";

import React, { useState } from "react";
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
  Pencil,
  AlertTriangle,
  Star,
  Trash2,
  RotateCcw,
  CalendarX,
} from "lucide-react";
import { Conversation } from "./types";
import SafeHtml from "@/components/shared/safeHtml";
import RichTextEditor from "@/components/shared/RichTextEditor/RichTextEditor";
import { cn } from "@/lib/utils";
import { useMail } from "./MailContext";
import { splitAddresses } from "@/lib/mail/types";
import { resolveAttachmentUrl } from "@/lib/attachment/api";

interface ConversationDetailProps {
  conversation: Conversation;
  onBack: () => void;
  onMarkUnread: () => void;
}

export const ConversationDetail = ({ conversation, onBack, onMarkUnread }: ConversationDetailProps) => {
  const { addReply, addForward, editDraft, cancelSchedule, toggleImportant, deleteMessage, restoreMessage } =
    useMail();

  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [activeForwardId, setActiveForwardId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Per-message "click again to confirm" state for delete-forever (STORY-082) —
  // mirrors the existing "Empty Trash" confirm pattern (components/modules/dashboard/Trash/TrashHeader.tsx).
  const [confirmPurgeId, setConfirmPurgeId] = useState<string | null>(null);

  const handleDeleteForever = (messageId: string) => {
    if (confirmPurgeId !== messageId) {
      setConfirmPurgeId(messageId);
      return;
    }
    setConfirmPurgeId(null);
    // Already binned — a second DELETE purges it for good (STORY-082).
    deleteMessage(messageId);
  };

  // Form states
  const [replyBody, setReplyBody] = useState("");
  const [replyAll, setReplyAll] = useState(false);
  const [forwardTo, setForwardTo] = useState("");
  const [forwardComment, setForwardComment] = useState("");

  // POST /mail/messages/{id}/reply — appends the sent reply to this thread in place.
  const handleReplySubmit = async () => {
    if (!replyBody.trim() || !activeReplyId || isSubmitting) return;
    setIsSubmitting(true);
    const success = await addReply(activeReplyId, { reply_all: replyAll, body_html: replyBody });
    setIsSubmitting(false);
    if (!success) return;
    setReplyBody("");
    setReplyAll(false);
    setActiveReplyId(null);
  };

  // POST /mail/messages/{id}/forward — appends the sent forward to this thread in place.
  const handleForwardSubmit = async () => {
    if (!forwardTo.trim() || !activeForwardId || isSubmitting) return;
    setIsSubmitting(true);
    const success = await addForward(activeForwardId, {
      to: splitAddresses(forwardTo),
      body_html: forwardComment,
    });
    setIsSubmitting(false);
    if (!success) return;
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
        {conversation.messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center text-sm text-muted-foreground">
            No messages left in this thread.
          </div>
        )}
        {conversation.messages.map((message) => {
          const isReplying = activeReplyId === message.id;
          const isForwarding = activeForwardId === message.id;
          // Binned but not yet purged — STORY-082: this thread may still have
          // OTHER live messages even while opened from the Bin route, so bin
          // state is checked per message, not from `conversation.folder`.
          const isBinned = Boolean(message.deletedAt) && !message.purgedAt;
          const isConfirmingPurge = confirmPurgeId === message.id;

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
                    {!isBinned && (
                      <button
                        onClick={() => toggleImportant(message.id, !message.isImportant)}
                        title={message.isImportant ? "Remove from Important" : "Mark as Important"}
                        className={cn(
                          "p-1.5 rounded-lg hover:bg-muted dark:hover:bg-white/10 transition-all cursor-pointer",
                          message.isImportant
                            ? "text-amber-500"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Star size={14} className={message.isImportant ? "fill-amber-500" : ""} />
                      </button>
                    )}
                    <span className="text-[10px] text-muted-foreground hidden sm:inline">
                      {formatMessageDate(message.receivedDateTime)}
                    </span>
                    {isBinned ? (
                      <>
                        <button
                          onClick={() => restoreMessage(message.id)}
                          title="Restore"
                          className="p-1.5 rounded-lg hover:bg-muted dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                        >
                          <RotateCcw size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteForever(message.id)}
                          onBlur={() =>
                            setTimeout(
                              () => setConfirmPurgeId((id) => (id === message.id ? null : id)),
                              200
                            )
                          }
                          title={isConfirmingPurge ? "Click again to delete forever" : "Delete forever"}
                          className={cn(
                            "p-1.5 rounded-lg transition-all cursor-pointer",
                            isConfirmingPurge
                              ? "bg-red-600 text-white hover:bg-red-700"
                              : "text-muted-foreground hover:bg-muted dark:hover:bg-white/10 hover:text-red-600"
                          )}
                        >
                          {isConfirmingPurge ? <AlertTriangle size={14} /> : <Trash2 size={14} />}
                        </button>
                      </>
                    ) : (
                      <>
                        {message.isDraft || message.isScheduled ? (
                          <>
                            <button
                              onClick={() => editDraft(message)}
                              title={message.isScheduled ? "Edit scheduled message" : "Edit draft"}
                              className="p-1.5 rounded-lg hover:bg-muted dark:hover:bg-white/10 text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                            >
                              <Pencil size={14} />
                            </button>
                            {message.isScheduled && (
                              <button
                                onClick={() => cancelSchedule(message)}
                                title="Cancel schedule — move to Drafts"
                                className="p-1.5 rounded-lg hover:bg-muted dark:hover:bg-white/10 text-muted-foreground hover:text-red-600 transition-all cursor-pointer"
                              >
                                <CalendarX size={14} />
                              </button>
                            )}
                          </>
                        ) : (
                          <>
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
                          </>
                        )}
                        <button
                          onClick={() => deleteMessage(message.id)}
                          title="Move to Bin"
                          className="p-1.5 rounded-lg hover:bg-muted dark:hover:bg-white/10 text-muted-foreground hover:text-red-600 transition-all cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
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
                          <a
                            href={resolveAttachmentUrl(att)}
                            download={att.name}
                            title="Download attachment"
                            className="p-1 hover:bg-muted dark:hover:bg-white/10 rounded text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                          >
                            <Download size={12} />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Storage-full notice — inbound persistence skipped some files (STORY-080) */}
                {message.attachmentsTruncated && (
                  <div className="mt-4 pl-1 sm:pl-12">
                    <div className="flex items-start gap-2 text-[11px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg px-3 py-2">
                      <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                      <span>
                        Some attachments were not saved — storage full. Upgrade your plan to keep future attachments.
                      </span>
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
                  <div className="flex items-center justify-between gap-2 mt-3">
                    <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={replyAll}
                        onChange={(e) => setReplyAll(e.target.checked)}
                        className="cursor-pointer"
                      />
                      Reply all
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveReplyId(null)}
                        className="px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted dark:hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleReplySubmit}
                        disabled={!replyBody.trim() || isSubmitting}
                        className={cn(
                          "flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white rounded-xl shadow-sm transition-colors cursor-pointer",
                          !replyBody.trim() || isSubmitting
                            ? "bg-blue-500/50 cursor-not-allowed opacity-60"
                            : "bg-blue-600 hover:bg-blue-700"
                        )}
                      >
                        <Send size={12} />
                        <span>{isSubmitting ? "Sending..." : "Send Reply"}</span>
                      </button>
                    </div>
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
                      disabled={!forwardTo.trim() || isSubmitting}
                      className={cn(
                        "flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white rounded-xl shadow-sm transition-colors cursor-pointer",
                        !forwardTo.trim() || isSubmitting
                          ? "bg-blue-500/50 cursor-not-allowed opacity-60"
                          : "bg-blue-600 hover:bg-blue-700"
                      )}
                    >
                      <Forward size={12} />
                      <span>{isSubmitting ? "Forwarding..." : "Forward Message"}</span>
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
