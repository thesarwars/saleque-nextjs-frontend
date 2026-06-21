"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Trash2, FileText, File, Loader2, AlertCircle, Paperclip } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { listAttachments, detachAttachment, resolveAttachmentUrl, attachAttachments } from "@/lib/attachment/api";
import { AttachmentPickerModal } from "@/components/shared/AttachmentUploader";
import type { Attachment } from "@/lib/attachment/types";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AttachmentIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.includes("pdf") || mimeType.startsWith("text/"))
    return <FileText className="w-5 h-5" />;
  return <File className="w-5 h-5" />;
}

// ─── Single attachment row ────────────────────────────────────────────────────

interface AttachmentRowProps {
  attachment: Attachment;
  onDelete: (id: string) => void;
}

const AttachmentRow = React.memo(({ attachment, onDelete }: AttachmentRowProps) => {
  const isImage = attachment.mimeType.startsWith("image/");
  const downloadUrl = resolveAttachmentUrl(attachment);
  // Fall back to the file-type icon if the image fails to load (e.g. the
  // underlying storage object is missing — orphaned row, expired URL).
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex items-center gap-4 px-5 py-3.5 group hover:bg-muted/40 dark:hover:bg-white/5 transition-colors">
      {/* Thumbnail or file icon */}
      <div className="w-10 h-10 rounded-lg border border-border/50 dark:border-white/10 bg-muted/30 dark:bg-white/5 flex items-center justify-center shrink-0 overflow-hidden">
        {isImage && !imgError ? (
          // Plain <img>: presigned S3 URLs (arbitrary host + query sig) don't fit
          // next/image's hostname allowlist.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={downloadUrl}
            alt={attachment.name}
            width={40}
            height={40}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="text-muted-foreground">
            <AttachmentIcon mimeType={attachment.mimeType} />
          </span>
        )}
      </div>

      {/* Name + meta */}
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium text-foreground dark:text-white truncate"
          title={attachment.name}
        >
          {attachment.name}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {formatBytes(attachment.sizeBytes)} &middot;{" "}
          {new Date(attachment.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <a
          href={downloadUrl}
          download={attachment.name}
          title="Download"
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/10 transition-colors"
        >
          <Download className="w-4 h-4" />
        </a>
        <button
          type="button"
          title="Delete attachment"
          onClick={() => onDelete(attachment.id)}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
});

AttachmentRow.displayName = "AttachmentRow";

// ─── Main content component ───────────────────────────────────────────────────

interface AttachmentsContentProps {
  parentKind: string;
  parentId: string;
}

export const AttachmentsContent = ({ parentKind, parentId }: AttachmentsContentProps) => {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attaching, setAttaching] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  // Incrementing this value triggers a re-fetch without calling setState in the effect body.
  const [reloadTick, setReloadTick] = useState(0);
  const reload = useCallback(() => setReloadTick((n) => n + 1), []);

  // ── Inline fetch — matches the pattern used in tasks/list/page.tsx ────────────
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);
    listAttachments({ parent_kind: parentKind, parent_id: parentId })
      .then((res) => {
        if (cancelled) return;
        setAttachments(res.items);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setAttachments([]);
        setLoading(false);
        setError(err instanceof Error ? err.message : "Failed to load attachments.");
      });
    return () => {
      cancelled = true;
    };
  }, [parentKind, parentId, reloadTick]);

  // ── Confirm from picker modal ────────────────────────────────────────────────
  const handlePickerConfirm = useCallback(
    async (ids: string[]) => {
      if (ids.length === 0) return;
      setAttaching(true);
      try {
        await attachAttachments(ids, parentKind, parentId, "doc");
        reload();
        toast.success(`${ids.length} file${ids.length > 1 ? "s" : ""} attached.`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to attach files.");
      } finally {
        setAttaching(false);
      }
    },
    [parentKind, parentId, reload]
  );

  // ── Detach from this record (keeps the universal workspace file) ─────────────
  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await detachAttachment(id, parentKind, parentId);
        toast.success("Attachment removed from this record.");
        reload();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to remove attachment.");
      }
    },
    [parentKind, parentId, reload]
  );

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight">
          Attachments
        </h2>
        <span className="text-xs text-muted-foreground font-medium">
          {loading ? "Loading…" : `${attachments.length} file${attachments.length !== 1 ? "s" : ""}`}
        </span>
      </div>

      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl overflow-hidden shadow-sm flex-1 min-h-[400px]">
        {/* Upload row */}
        <div className="px-5 py-4 border-b border-border/50 dark:border-white/5 flex items-center gap-3">
          <button
            type="button"
            disabled={attaching}
            onClick={() => setPickerOpen(true)}
            className={cn(
              "flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg border transition-colors",
              "border-border/50 dark:border-white/10",
              "text-muted-foreground hover:text-foreground dark:hover:text-white",
              "hover:bg-muted dark:hover:bg-white/5",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {attaching ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <Paperclip className="w-4 h-4 shrink-0" />
            )}
            {attaching ? "Attaching…" : "Attach Files"}
          </button>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            <span className="text-sm">Loading attachments…</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
            <AlertCircle className="w-6 h-6 text-red-400" />
            <p className="text-sm">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="text-xs text-blue-500 hover:text-blue-400 font-medium"
            >
              Retry
            </button>
          </div>
        ) : attachments.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground italic font-medium text-sm">
            No attachments yet
          </div>
        ) : (
          <div className="divide-y divide-border/50 dark:divide-white/5">
            {attachments.map((att) => (
              <AttachmentRow key={att.id} attachment={att} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {/* Media library picker modal */}
      <AttachmentPickerModal
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onConfirm={handlePickerConfirm}
        title="Attach Files"
      />
    </div>
  );
};
