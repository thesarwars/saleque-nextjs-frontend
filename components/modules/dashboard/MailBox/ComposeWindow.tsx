"use client";

import React, { useEffect, useState } from "react";
import { X, Minimize2, Maximize2, Trash, Send } from "lucide-react";
import RichTextEditor from "@/components/shared/RichTextEditor/RichTextEditor";
import { cn } from "@/lib/utils";
import { useMail, type ComposeFormData } from "./MailContext";

interface ComposeWindowProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (
    data: ComposeFormData,
    opts?: { id?: string; threadId?: string }
  ) => Promise<{ success: boolean; draftId?: string }>;
}

export const ComposeWindow = ({ isOpen, onClose, onSend }: ComposeWindowProps) => {
  const { composePrefill, composeToken, saveDraft } = useMail();

  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Form inputs
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");

  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);

  // Tracks the draft row this session is editing (from `composePrefill`, or
  // whatever id a first auto-save-on-discard came back with) — reusing it on
  // every further save updates the SAME draft instead of duplicating it.
  const [draftId, setDraftId] = useState<string | undefined>(undefined);
  const [threadId, setThreadId] = useState<string | undefined>(undefined);

  // Every fresh compose open (blank via the FAB/sidebar, or a draft via
  // `editDraft`) bumps `composeToken` — reset local state from the prefill.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTo(composePrefill?.to ?? "");
    setCc(composePrefill?.cc ?? "");
    setBcc(composePrefill?.bcc ?? "");
    setSubject(composePrefill?.subject ?? "");
    setBody(composePrefill?.body ?? "");
    setShowCc(Boolean(composePrefill?.cc));
    setShowBcc(Boolean(composePrefill?.bcc));
    setDraftId(composePrefill?.id);
    setThreadId(composePrefill?.threadId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [composeToken]);

  if (!isOpen) return null;

  const isBlank = !to.trim() && !cc.trim() && !bcc.trim() && !subject.trim() && !body.trim();

  const handleSend = async () => {
    if (!to.trim() || !subject.trim() || isSending) return;
    setIsSending(true);
    const result = await onSend({ to, cc, bcc, subject, body }, { id: draftId, threadId });
    setIsSending(false);
    if (result.success) {
      // Reset Form
      setTo("");
      setSubject("");
      setBody("");
      setCc("");
      setBcc("");
      setDraftId(undefined);
      setThreadId(undefined);
      onClose();
      return;
    }
    // Failed (422, or SMTP fell back to Drafts) — keep the content in place
    // so nothing is lost; track the draft id a fallback save may have created.
    if (result.draftId) setDraftId(result.draftId);
  };

  // Discard/close: nothing typed → just close; otherwise auto-save as a
  // draft (updating the same row on repeat saves) before closing.
  const handleDiscard = async () => {
    if (isBlank) {
      onClose();
      return;
    }
    const savedId = await saveDraft({ to, cc, bcc, subject, body }, { id: draftId, threadId });
    setDraftId(savedId);
    onClose();
  };

  return (
    <div
      className={cn(
        "fixed z-50 bg-white dark:bg-[#181818] border border-border dark:border-white/10 rounded-t-2xl shadow-2xl flex flex-col transition-all duration-300",
        isMinimized
          ? "bottom-0 right-4 w-72 h-12"
          : isMaximized
          ? "top-16 left-4 right-4 bottom-0 md:left-64 md:right-10 md:bottom-4 h-[calc(100vh-80px)] w-auto"
          : "bottom-0 right-4 md:right-10 w-[92vw] sm:w-[500px] h-[480px]"
      )}
    >
      {/* Title / Action Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900 text-white dark:bg-zinc-900 rounded-t-2xl select-none shrink-0">
        <span className="text-xs font-semibold">New Message</span>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsMinimized((prev) => !prev)}
            title="Minimize"
            className="p-1 hover:bg-white/10 rounded transition-colors cursor-pointer"
          >
            <Minimize2 size={13} />
          </button>
          {!isMinimized && (
            <button
              onClick={() => setIsMaximized((prev) => !prev)}
              title={isMaximized ? "Restore" : "Maximize"}
              className="p-1 hover:bg-white/10 rounded transition-colors cursor-pointer"
            >
              <Maximize2 size={13} />
            </button>
          )}
          <button
            onClick={handleDiscard}
            title="Close"
            className="p-1 hover:bg-white/10 rounded transition-colors cursor-pointer"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Main Form Fields */}
      {!isMinimized && (
        <div className="flex-1 flex flex-col p-3 gap-3 overflow-hidden">
          {/* Recipient inputs */}
          <div className="space-y-1.5 shrink-0 border-b border-border/40 pb-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 flex-1">
                <span className="text-muted-foreground font-medium min-w-[30px]">To:</span>
                <input
                  type="text"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="recipients@example.com"
                  className="flex-1 bg-transparent border-none outline-none text-foreground"
                />
              </div>
              <div className="flex gap-2 text-muted-foreground select-none shrink-0 font-medium">
                <button
                  type="button"
                  onClick={() => setShowCc((p) => !p)}
                  className="hover:text-foreground cursor-pointer text-[10px] uppercase"
                >
                  Cc
                </button>
                <button
                  type="button"
                  onClick={() => setShowBcc((p) => !p)}
                  className="hover:text-foreground cursor-pointer text-[10px] uppercase"
                >
                  Bcc
                </button>
              </div>
            </div>

            {showCc && (
              <div className="flex items-center gap-2 text-xs border-t border-border/20 pt-1.5">
                <span className="text-muted-foreground font-medium min-w-[30px]">Cc:</span>
                <input
                  type="text"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  placeholder="carbon-copy@example.com"
                  className="flex-1 bg-transparent border-none outline-none text-foreground"
                />
              </div>
            )}

            {showBcc && (
              <div className="flex items-center gap-2 text-xs border-t border-border/20 pt-1.5">
                <span className="text-muted-foreground font-medium min-w-[30px]">Bcc:</span>
                <input
                  type="text"
                  value={bcc}
                  onChange={(e) => setBcc(e.target.value)}
                  placeholder="blind-carbon-copy@example.com"
                  className="flex-1 bg-transparent border-none outline-none text-foreground"
                />
              </div>
            )}
          </div>

          {/* Subject Field */}
          <div className="flex items-center gap-2 text-xs border-b border-border/40 pb-2 shrink-0">
            <span className="text-muted-foreground font-medium min-w-[30px]">Subject:</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter subject title"
              className="flex-1 bg-transparent border-none outline-none text-foreground"
            />
          </div>

          {/* Rich Text Editor */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            <RichTextEditor
              value={body}
              onChange={setBody}
              placeholder="Compose your email..."
              minHeight={isMaximized ? "calc(100vh - 350px)" : "160px"}
              maxHeight={isMaximized ? "calc(100vh - 300px)" : "220px"}
              showAttachments={true}
            />
          </div>

          {/* Send / Trash Toolbar Footer */}
          <div className="flex items-center justify-between border-t border-border/40 pt-2 shrink-0">
            <button
              onClick={handleSend}
              disabled={!to.trim() || !subject.trim() || isSending}
              className={cn(
                "flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-all cursor-pointer active:scale-[0.97]",
                !to.trim() || !subject.trim() || isSending
                  ? "bg-blue-500/50 cursor-not-allowed opacity-60"
                  : "bg-blue-600 hover:bg-blue-700"
              )}
            >
              <Send size={13} />
              <span>{isSending ? "Sending..." : "Send"}</span>
            </button>

            <button
              onClick={handleDiscard}
              title="Discard draft"
              className="p-2 hover:bg-red-500/10 text-muted-foreground hover:text-red-500 rounded-xl transition-all cursor-pointer"
            >
              <Trash size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default ComposeWindow;
