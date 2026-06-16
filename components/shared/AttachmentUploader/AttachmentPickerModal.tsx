"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  File,
  FileText,
  Loader2,
  Upload,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  listAttachments,
  uploadAttachment,
  resolveAttachmentUrl,
} from "@/lib/attachment/api";
import type { Attachment } from "@/lib/attachment/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function NonImageIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.includes("pdf") || mimeType.startsWith("text/"))
    return <FileText className="w-6 h-6" />;
  return <File className="w-6 h-6" />;
}

// ─── Single media card ────────────────────────────────────────────────────────

interface MediaCardProps {
  attachment: Attachment;
  selected: boolean;
  uploading?: boolean;
  onToggle: (id: string) => void;
}

const MediaCard = React.memo(
  ({ attachment, selected, uploading = false, onToggle }: MediaCardProps) => {
    const isImage = attachment.mimeType.startsWith("image/");
    const url = resolveAttachmentUrl(attachment);

    return (
      <button
        type="button"
        onClick={() => !uploading && onToggle(attachment.id)}
        disabled={uploading}
        aria-pressed={selected}
        aria-label={attachment.name}
        className={cn(
          "relative flex flex-col overflow-hidden rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "bg-muted/30 dark:bg-white/5",
          selected
            ? "border-primary ring-2 ring-primary/40"
            : "border-border/50 dark:border-white/10 hover:border-border dark:hover:border-white/30",
          uploading && "opacity-60 cursor-wait"
        )}
      >
        {/* Thumbnail area */}
        <div className="aspect-square w-full flex items-center justify-center overflow-hidden bg-muted/40 dark:bg-white/5">
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          ) : isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt={attachment.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-muted-foreground">
              <NonImageIcon mimeType={attachment.mimeType} />
            </span>
          )}
        </div>

        {/* Name + size */}
        <div className="px-2 py-1.5 flex flex-col min-w-0">
          <span
            className="text-xs font-medium text-foreground dark:text-white truncate leading-snug"
            title={attachment.name}
          >
            {attachment.name}
          </span>
          <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
            {uploading ? "Uploading…" : formatBytes(attachment.sizeBytes)}
          </span>
        </div>

        {/* Selection badge */}
        {selected && (
          <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow">
            <Check className="w-3 h-3 text-primary-foreground" />
          </span>
        )}
      </button>
    );
  }
);

MediaCard.displayName = "MediaCard";

// ─── Uploading-placeholder card (before the server id arrives) ────────────────

interface UploadingCardProps {
  name: string;
}

const UploadingCard = React.memo(({ name }: UploadingCardProps) => (
  <div className="relative flex flex-col overflow-hidden rounded-lg border border-border/50 dark:border-white/10 bg-muted/30 dark:bg-white/5 opacity-70">
    <div className="aspect-square w-full flex items-center justify-center bg-muted/40 dark:bg-white/5">
      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
    </div>
    <div className="px-2 py-1.5 flex flex-col min-w-0">
      <span
        className="text-xs font-medium text-foreground dark:text-white truncate leading-snug"
        title={name}
      >
        {name}
      </span>
      <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
        Uploading…
      </span>
    </div>
  </div>
));

UploadingCard.displayName = "UploadingCard";

// ─── Pending upload entry tracked locally ─────────────────────────────────────

interface PendingUpload {
  /** Client key for list stability */
  key: string;
  name: string;
  /** Set once the upload resolves */
  attachment: Attachment | null;
  status: "uploading" | "done" | "error";
}

let _keyCounter = 0;
function nextKey() {
  return `picker-${++_keyCounter}`;
}

// ─── Props ────────────────────────────────────────────────────────────────────

export interface AttachmentPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the ids of all confirmed attachments. */
  onConfirm: (attachmentIds: string[]) => void;
  title?: string;
}

// ─── Modal ────────────────────────────────────────────────────────────────────

export const AttachmentPickerModal = ({
  open,
  onOpenChange,
  onConfirm,
  title = "Attach Files",
}: AttachmentPickerModalProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Existing workspace attachments
  const [library, setLibrary] = useState<Attachment[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  // Local upload queue
  const [pending, setPending] = useState<PendingUpload[]>([]);

  // Multi-select
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // ── Load workspace library on open ──────────────────────────────────────────
  const loadLibrary = useCallback(() => {
    setLibraryLoading(true);
    setLibraryError(null);
    listAttachments({ is_temporary: false, limit: 50 })
      .then((res) => {
        setLibrary(res.items);
        setLibraryLoading(false);
      })
      .catch((err: unknown) => {
        setLibraryError(
          err instanceof Error ? err.message : "Failed to load media library."
        );
        setLibraryLoading(false);
        toast.error(
          err instanceof Error ? err.message : "Failed to load media library."
        );
      });
  }, []);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadLibrary();
    } else {
      // Reset all local state when the modal is dismissed
      setSelectedIds(new Set());
      setPending([]);
      setLibrary([]);
      setLibraryError(null);
    }
  }, [open, loadLibrary]);

  // ── Toggle selection ─────────────────────────────────────────────────────────
  const handleToggle = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  // ── Upload from device ────────────────────────────────────────────────────────
  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (files.length === 0) return;
      // Reset so the same file can be re-selected later
      e.target.value = "";

      const placeholders: PendingUpload[] = files.map((f) => ({
        key: nextKey(),
        name: f.name,
        attachment: null,
        status: "uploading",
      }));

      setPending((prev) => [...prev, ...placeholders]);

      files.forEach((file, idx) => {
        const key = placeholders[idx].key;
        uploadAttachment(file)
          .then((att) => {
            setPending((prev) =>
              prev.map((p) =>
                p.key === key ? { ...p, attachment: att, status: "done" } : p
              )
            );
            // Prepend the freshly-uploaded attachment to the library grid and
            // auto-select it.
            setLibrary((prev) => [att, ...prev]);
            setSelectedIds((prev) => new Set([...prev, att.id]));
          })
          .catch((err: unknown) => {
            toast.error(
              `Failed to upload "${file.name}": ${err instanceof Error ? err.message : "Unknown error"}`
            );
            setPending((prev) =>
              prev.map((p) =>
                p.key === key ? { ...p, status: "error" } : p
              )
            );
          });
      });
    },
    []
  );

  // ── Confirm ───────────────────────────────────────────────────────────────────
  const handleConfirm = useCallback(() => {
    onConfirm(Array.from(selectedIds));
    onOpenChange(false);
  }, [selectedIds, onConfirm, onOpenChange]);

  // ── Derived ───────────────────────────────────────────────────────────────────
  const anyUploading = pending.some((p) => p.status === "uploading");
  const selectedCount = selectedIds.size;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        overlayClassName="bg-black/40 backdrop-blur-sm"
        className="flex flex-col w-[calc(100vw-2rem)] max-w-3xl max-h-[85vh] p-0 overflow-hidden bg-white dark:bg-[#171716] border-neutral-200 dark:border-white/5 rounded-2xl shadow-2xl"
        showCloseButton
      >
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border dark:border-white/10 shrink-0">
          <DialogTitle className="text-xl font-bold text-foreground dark:text-white">
            {title}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Select files from the workspace library or upload new ones from your
            device.
          </DialogDescription>
        </DialogHeader>

        {/* Toolbar */}
        <div className="px-6 py-3 border-b border-border/50 dark:border-white/5 shrink-0 flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">
            {libraryLoading
              ? "Loading library…"
              : `${library.length} file${library.length !== 1 ? "s" : ""} in workspace`}
          </span>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={anyUploading}
            className={cn(
              "flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg border transition-colors",
              "border-border/50 dark:border-white/10",
              "text-muted-foreground hover:text-foreground dark:hover:text-white",
              "hover:bg-muted dark:hover:bg-white/5",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {anyUploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            Upload from device
          </button>
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            aria-hidden="true"
            tabIndex={-1}
            onChange={handleFileInputChange}
          />
        </div>

        {/* Grid body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4">
          {libraryLoading && library.length === 0 ? (
            <div className="flex items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              <span className="text-sm">Loading media library…</span>
            </div>
          ) : libraryError && library.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
              <AlertCircle className="w-6 h-6 text-red-400" />
              <p className="text-sm">{libraryError}</p>
              <button
                type="button"
                onClick={loadLibrary}
                className="text-xs text-blue-500 hover:text-blue-400 font-medium"
              >
                Retry
              </button>
            </div>
          ) : library.length === 0 && !anyUploading ? (
            <div className="py-20 text-center text-muted-foreground italic font-medium text-sm">
              No files in the workspace yet. Upload one from your device.
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {library.map((att) => (
                <MediaCard
                  key={att.id}
                  attachment={att}
                  selected={selectedIds.has(att.id)}
                  onToggle={handleToggle}
                />
              ))}
              {/* In-progress upload placeholders (before server id arrives) */}
              {pending
                .filter((p) => p.status === "uploading")
                .map((p) => (
                  <UploadingCard key={p.key} name={p.name} />
                ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="px-6 py-4 border-t border-border/50 dark:border-white/5 shrink-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl border-border dark:border-white/10"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={selectedCount === 0 || anyUploading}
            className={cn(
              "rounded-xl px-5",
              "bg-[#2b2b2b] dark:bg-white/10 text-white",
              "hover:bg-black dark:hover:bg-white/15",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {selectedCount === 0
              ? "Attach files"
              : `Attach ${selectedCount} file${selectedCount !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
