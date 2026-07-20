"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { X, Minimize2, Maximize2, Trash, Send, Loader2, AlertCircle, Paperclip, Clock } from "lucide-react";
import { toast } from "sonner";
import RichTextEditor from "@/components/shared/RichTextEditor/RichTextEditor";
import { cn } from "@/lib/utils";
import {
  attachAttachments,
  AttachmentApiError,
  detachAttachment,
  getStorageUsage,
  uploadAttachment,
} from "@/lib/attachment/api";
import type { StorageUsage } from "@/lib/attachment/types";
import { toLocalDatetimeInputValue } from "@/lib/mail/types";
import { useMail, type ComposeFormData } from "./MailContext";

interface ComposeWindowProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (
    data: ComposeFormData,
    opts?: { id?: string; threadId?: string; scheduledAt?: string }
  ) => Promise<{ success: boolean; draftId?: string }>;
}

/** Local upload/link state for a file selected via RichTextEditor's onFilesChange (STORY-080). */
interface AttachmentEntry {
  file: File;
  status: "uploading" | "done" | "error";
  attachmentId?: string;
  error?: string;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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

  // Schedule send (STORY-082) — `datetime-local` input value; "" = send now.
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleAt, setScheduleAt] = useState("");
  // The input's `min` bound — computed in an effect (not during render) to
  // keep the component render-pure (Date.now() is impure); re-derived each
  // time the picker opens.
  const [scheduleMin, setScheduleMin] = useState("");
  useEffect(() => {
    if (!showSchedule) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScheduleMin(toLocalDatetimeInputValue(new Date(Date.now() + 60_000)));
  }, [showSchedule]);

  // Tracks the draft row this session is editing (from `composePrefill`, or
  // whatever id a first auto-save-on-discard came back with) — reusing it on
  // every further save updates the SAME draft instead of duplicating it.
  const [draftId, setDraftId] = useState<string | undefined>(undefined);
  const [threadId, setThreadId] = useState<string | undefined>(undefined);

  // Files picked via the RichTextEditor attach button — uploaded + linked to
  // `draftId` (creating the draft first if none exists yet) as soon as
  // they're selected, so they travel with the message on send (STORY-080).
  const [attachmentEntries, setAttachmentEntries] = useState<AttachmentEntry[]>([]);
  const [usage, setUsage] = useState<StorageUsage | null>(null);
  const prevFilesRef = useRef<File[]>([]);
  const ensureDraftIdRef = useRef<Promise<string | undefined> | null>(null);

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
    // Reopening a Scheduled message (STORY-082) — seed the schedule picker
    // from its current send time (UTC) so it shows as still-scheduled and
    // the user can reschedule (change the time) or clear it and discard to
    // Drafts, rather than starting from a blank "send now" compose.
    setShowSchedule(Boolean(composePrefill?.scheduledAt));
    setScheduleAt(
      composePrefill?.scheduledAt
        ? toLocalDatetimeInputValue(new Date(composePrefill.scheduledAt))
        : ""
    );
    setScheduleMin("");
    setDraftId(composePrefill?.id);
    setThreadId(composePrefill?.threadId);
    setAttachmentEntries([]);
    prevFilesRef.current = [];
    ensureDraftIdRef.current = null;
    getStorageUsage()
      .then(setUsage)
      .catch(() => {
        // Non-fatal — the quota bar just stays hidden until it loads.
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [composeToken]);

  // Reuses `saveDraft` (same path `handleDiscard` already uses) to create the
  // draft row the very first attachment needs a `parent_id` for; concurrent
  // callers (a multi-file selection) share the same in-flight promise so only
  // one draft row is created.
  const ensureDraftId = useCallback(async (): Promise<string | undefined> => {
    if (draftId) return draftId;
    if (ensureDraftIdRef.current) return ensureDraftIdRef.current;
    const promise = saveDraft({ to, cc, bcc, subject, body }, { id: undefined, threadId })
      .then((id) => {
        if (id) setDraftId(id);
        return id;
      })
      .finally(() => {
        ensureDraftIdRef.current = null;
      });
    ensureDraftIdRef.current = promise;
    return promise;
  }, [draftId, saveDraft, to, cc, bcc, subject, body, threadId]);

  const refreshUsage = useCallback(() => {
    getStorageUsage()
      .then(setUsage)
      .catch(() => {
        // Non-fatal: the bar just stays at its last known value.
      });
  }, []);

  // Upload one newly-selected file and link it to the draft. Failures mark
  // the entry `error` inline and never throw — the message stays sendable
  // without that file (STORY-080).
  const uploadFile = useCallback(
    async (file: File) => {
      const id = await ensureDraftId();
      if (!id) {
        setAttachmentEntries((prev) =>
          prev.map((e) => (e.file === file ? { ...e, status: "error", error: "Couldn't prepare draft" } : e))
        );
        return;
      }
      try {
        const att = await uploadAttachment(file);
        await attachAttachments([att.id], "mail_message", id);
        setAttachmentEntries((prev) =>
          prev.map((e) => (e.file === file ? { ...e, status: "done", attachmentId: att.id } : e))
        );
        refreshUsage();
      } catch (err) {
        const message =
          err instanceof AttachmentApiError && err.code === "E_STORAGE_QUOTA_EXCEEDED"
            ? "Would exceed the workspace storage limit"
            : err instanceof Error
              ? err.message
              : "Failed to attach";
        setAttachmentEntries((prev) =>
          prev.map((e) => (e.file === file ? { ...e, status: "error", error: message } : e))
        );
        toast.error(`Couldn't attach "${file.name}": ${message}`);
        refreshUsage();
      }
    },
    [ensureDraftId, refreshUsage]
  );

  // RichTextEditor reports its full current file list on every add/remove —
  // diff against the last snapshot to upload only newly-added files and
  // detach any that were removed before send.
  const handleFilesChange = useCallback(
    (files: File[]) => {
      const prevFiles = prevFilesRef.current;
      prevFilesRef.current = files;
      const added = files.filter((f) => !prevFiles.includes(f));
      const removed = prevFiles.filter((f) => !files.includes(f));

      if (removed.length > 0) {
        attachmentEntries
          .filter((e) => removed.includes(e.file) && e.attachmentId)
          .forEach((e) => {
            if (draftId && e.attachmentId) {
              detachAttachment(e.attachmentId, "mail_message", draftId).then(refreshUsage).catch(() => {});
            }
          });
        setAttachmentEntries((prev) => prev.filter((e) => !removed.includes(e.file)));
      }

      if (added.length === 0) return;

      // Client-side quota pre-check (mirrors AttachmentPickerModal) — instant
      // feedback; the backend still enforces this on the attach call itself.
      const accepted: File[] = [];
      const rejected: File[] = [];
      if (usage) {
        let projected = usage.usedBytes;
        for (const file of added) {
          if (projected + file.size > usage.limitBytes) {
            rejected.push(file);
            continue;
          }
          projected += file.size;
          accepted.push(file);
        }
      } else {
        accepted.push(...added);
      }

      if (rejected.length > 0) {
        setAttachmentEntries((prev) => [
          ...prev,
          ...rejected.map((file) => ({
            file,
            status: "error" as const,
            error: "Exceeds remaining workspace storage",
          })),
        ]);
        rejected.forEach((file) =>
          toast.error(`"${file.name}" exceeds the remaining workspace storage.`)
        );
      }

      if (accepted.length > 0) {
        setAttachmentEntries((prev) => [
          ...prev,
          ...accepted.map((file) => ({ file, status: "uploading" as const })),
        ]);
        accepted.forEach((file) => {
          void uploadFile(file);
        });
      }
    },
    [attachmentEntries, draftId, usage, uploadFile, refreshUsage]
  );

  if (!isOpen) return null;

  const isBlank =
    !to.trim() && !cc.trim() && !bcc.trim() && !subject.trim() && !body.trim() && attachmentEntries.length === 0;
  const anyUploading = attachmentEntries.some((e) => e.status === "uploading");

  const handleSend = async () => {
    if (!to.trim() || !subject.trim() || isSending || anyUploading) return;
    // Client-side "must be future" guard (STORY-082) — the backend 422s on a
    // past `scheduled_at`; the `min` attribute on the input already steers
    // the picker, but a manually-typed value still needs this check.
    let scheduledIso: string | undefined;
    if (scheduleAt) {
      const picked = new Date(scheduleAt);
      if (Number.isNaN(picked.getTime()) || picked.getTime() <= Date.now()) {
        toast.error("Pick a future date and time to schedule this message.");
        return;
      }
      scheduledIso = picked.toISOString();
    }
    setIsSending(true);
    const result = await onSend(
      { to, cc, bcc, subject, body },
      { id: draftId, threadId, scheduledAt: scheduledIso }
    );
    setIsSending(false);
    if (result.success) {
      // Reset Form
      setTo("");
      setSubject("");
      setBody("");
      setCc("");
      setBcc("");
      setShowSchedule(false);
      setScheduleAt("");
      setDraftId(undefined);
      setThreadId(undefined);
      setAttachmentEntries([]);
      prevFilesRef.current = [];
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

  // Storage usage bar (clamped 0–100%) — mirrors AttachmentPickerModal:
  // amber ≥75%, red ≥90%.
  const usagePct = usage ? Math.min(100, (usage.usedBytes / Math.max(1, usage.limitBytes)) * 100) : 0;
  const usageBarColor = usagePct >= 90 ? "bg-red-500" : usagePct >= 75 ? "bg-amber-500" : "bg-[#576BFF]";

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
                <button
                  type="button"
                  onClick={() => setShowSchedule((p) => !p)}
                  title="Schedule send"
                  className={cn(
                    "hover:text-foreground cursor-pointer text-[10px] uppercase",
                    scheduleAt && "text-blue-600 dark:text-blue-400 font-semibold"
                  )}
                >
                  Schedule
                </button>
              </div>
            </div>

            {showSchedule && (
              <div className="flex items-center gap-2 text-xs border-t border-border/20 pt-1.5">
                <span className="text-muted-foreground font-medium min-w-[30px]">Send:</span>
                <input
                  type="datetime-local"
                  value={scheduleAt}
                  min={scheduleMin || undefined}
                  onChange={(e) => setScheduleAt(e.target.value)}
                  className="flex-1 bg-transparent border-none outline-none text-foreground"
                />
                {scheduleAt && (
                  <button
                    type="button"
                    onClick={() => setScheduleAt("")}
                    title="Send now instead"
                    className="text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            )}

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
              onFilesChange={handleFilesChange}
            />
          </div>

          {/* Attachment upload status + workspace storage quota (STORY-080) */}
          {attachmentEntries.length > 0 && (
            <div className="shrink-0 space-y-1.5 border-t border-border/40 pt-2">
              {attachmentEntries.map((entry, idx) => (
                <div
                  key={`${entry.file.name}-${entry.file.size}-${idx}`}
                  className="flex items-center gap-2 text-[11px]"
                >
                  {entry.status === "uploading" ? (
                    <Loader2 size={12} className="shrink-0 animate-spin text-muted-foreground" />
                  ) : entry.status === "error" ? (
                    <AlertCircle size={12} className="shrink-0 text-red-500" />
                  ) : (
                    <Paperclip size={12} className="shrink-0 text-muted-foreground" />
                  )}
                  <span className="truncate text-muted-foreground" title={entry.file.name}>
                    {entry.file.name}
                  </span>
                  <span
                    className={cn(
                      "shrink-0",
                      entry.status === "error" ? "text-red-500" : "text-muted-foreground/70"
                    )}
                  >
                    {entry.status === "uploading"
                      ? "Uploading…"
                      : entry.status === "error"
                        ? entry.error ?? "Failed to attach"
                        : "Attached"}
                  </span>
                </div>
              ))}

              {usage && (
                <div className="flex items-center gap-2 pt-0.5">
                  <div
                    className="flex-1 h-1 rounded-full bg-muted dark:bg-white/10 overflow-hidden"
                    role="progressbar"
                    aria-label="Workspace storage used"
                    aria-valuemin={0}
                    aria-valuemax={usage.limitBytes}
                    aria-valuenow={usage.usedBytes}
                  >
                    <div
                      className={cn("h-full rounded-full transition-all duration-300", usageBarColor)}
                      style={{ width: `${usagePct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap tabular-nums shrink-0">
                    {formatBytes(usage.usedBytes)} / {formatBytes(usage.limitBytes)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Send / Trash Toolbar Footer */}
          <div className="flex items-center justify-between border-t border-border/40 pt-2 shrink-0">
            <button
              onClick={handleSend}
              disabled={!to.trim() || !subject.trim() || isSending || anyUploading}
              className={cn(
                "flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-all cursor-pointer active:scale-[0.97]",
                !to.trim() || !subject.trim() || isSending || anyUploading
                  ? "bg-blue-500/50 cursor-not-allowed opacity-60"
                  : "bg-blue-600 hover:bg-blue-700"
              )}
            >
              {scheduleAt ? <Clock size={13} /> : <Send size={13} />}
              <span>{isSending ? (scheduleAt ? "Scheduling..." : "Sending...") : scheduleAt ? "Schedule" : "Send"}</span>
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
