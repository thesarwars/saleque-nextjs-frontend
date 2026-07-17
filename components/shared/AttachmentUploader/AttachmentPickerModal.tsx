"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  File,
  FileText,
  Loader2,
  Upload,
  AlertCircle,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  listAttachments,
  uploadAttachment,
  deleteAttachment,
  resolveAttachmentUrl,
  getStorageUsage,
  AttachmentApiError,
} from "@/lib/attachment/api";
import type { Attachment, StorageUsage } from "@/lib/attachment/types";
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
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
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
  deleting?: boolean;
  onToggle: (id: string) => void;
  onView: (att: Attachment) => void;
  onDelete: (att: Attachment) => void;
}

const MediaCard = React.memo(
  ({
    attachment,
    selected,
    uploading = false,
    deleting = false,
    onToggle,
    onView,
    onDelete,
  }: MediaCardProps) => {
    const isImage = attachment.mimeType.startsWith("image/");
    const url = resolveAttachmentUrl(attachment);
    // Fall back to the file-type icon when the image object can't be loaded.
    const [imgError, setImgError] = useState(false);
    // Two-step delete confirm so a single mis-click can't destroy a file.
    const [confirmDelete, setConfirmDelete] = useState(false);
    const canPreview = isImage && !imgError;

    const handleThumbClick = () => {
      if (uploading || deleting) return;
      // Clicking the image opens the full-screen viewer; other files toggle
      // selection (there's nothing to preview).
      if (canPreview) onView(attachment);
      else onToggle(attachment.id);
    };

    const handleDeleteClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (deleting) return;
      if (!confirmDelete) {
        setConfirmDelete(true);
        setTimeout(() => setConfirmDelete(false), 3000);
        return;
      }
      setConfirmDelete(false);
      onDelete(attachment);
    };

    return (
      <div
        className={cn(
          "relative flex flex-col overflow-hidden rounded-lg border transition-all group",
          "bg-muted/30 dark:bg-white/5",
          selected
            ? "border-primary ring-2 ring-primary/40"
            : "border-border/50 dark:border-white/10 hover:border-border dark:hover:border-white/30",
          (uploading || deleting) && "opacity-60"
        )}
      >
        {/* Thumbnail area (click → view image / select file) */}
        <button
          type="button"
          onClick={handleThumbClick}
          disabled={uploading || deleting}
          aria-label={canPreview ? `Preview ${attachment.name}` : attachment.name}
          className="aspect-square w-full flex items-center justify-center overflow-hidden bg-muted/40 dark:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:cursor-wait"
        >
          {uploading || deleting ? (
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          ) : canPreview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt={attachment.name}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="text-muted-foreground">
              <NonImageIcon mimeType={attachment.mimeType} />
            </span>
          )}
        </button>

        {/* Name + size */}
        <div className="px-2 py-1.5 flex flex-col min-w-0">
          <span
            className="text-xs font-medium text-foreground dark:text-white truncate leading-snug"
            title={attachment.name}
          >
            {attachment.name}
          </span>
          <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
            {uploading
              ? "Uploading…"
              : deleting
                ? "Deleting…"
                : formatBytes(attachment.sizeBytes)}
          </span>
        </div>

        {/* Selection checkbox (top-left) */}
        {!uploading && !deleting && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggle(attachment.id);
            }}
            aria-pressed={selected}
            aria-label={selected ? "Deselect file" : "Select file"}
            className={cn(
              "absolute top-1.5 left-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected
                ? "bg-primary text-primary-foreground"
                : "bg-black/40 text-white/90 opacity-0 group-hover:opacity-100 hover:bg-black/60"
            )}
          >
            {selected && <Check className="w-3 h-3" />}
          </button>
        )}

        {/* Delete (top-right) — two-step confirm */}
        {!uploading && (
          <button
            type="button"
            onClick={handleDeleteClick}
            disabled={deleting}
            aria-label={confirmDelete ? `Confirm delete ${attachment.name}` : `Delete ${attachment.name}`}
            title={confirmDelete ? "Click again to delete" : "Delete file"}
            className={cn(
              "absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center shadow transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
              confirmDelete
                ? "bg-red-600 text-white opacity-100 scale-110"
                : "bg-black/40 text-white/90 opacity-0 group-hover:opacity-100 hover:bg-red-600 hover:text-white"
            )}
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>
    );
  }
);

MediaCard.displayName = "MediaCard";

// ─── Library kind filter (STORY-080 — scope the workspace library by parent_kind) ─

type LibraryFilter = "all" | "mail";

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
  // Scope the library to a parent_kind — "Mail attachments" surfaces files
  // sent/received via the mailbox (parent_kind='mail_message', STORY-080).
  const [libraryFilter, setLibraryFilter] = useState<LibraryFilter>("all");

  // Local upload queue
  const [pending, setPending] = useState<PendingUpload[]>([]);

  // Multi-select
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Full-screen image viewer + in-flight deletes
  const [viewer, setViewer] = useState<Attachment | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  // Workspace storage quota usage (used / limit bytes)
  const [usage, setUsage] = useState<StorageUsage | null>(null);

  const refreshUsage = useCallback(() => {
    getStorageUsage()
      .then(setUsage)
      .catch(() => {
        // Non-fatal: the bar just stays at its last known value.
      });
  }, []);

  // ── Load workspace library on open ──────────────────────────────────────────
  const loadLibrary = useCallback(() => {
    setLibraryLoading(true);
    setLibraryError(null);
    listAttachments({
      is_temporary: false,
      limit: 50,
      parent_kind: libraryFilter === "mail" ? "mail_message" : undefined,
    })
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
  }, [libraryFilter]);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadLibrary();
      refreshUsage();
    } else {
      // Reset all local state when the modal is dismissed
      setSelectedIds(new Set());
      setPending([]);
      setLibrary([]);
      setLibraryError(null);
      setLibraryFilter("all");
      setViewer(null);
      setDeletingIds(new Set());
      setUsage(null);
    }
  }, [open, loadLibrary, refreshUsage]);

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

  // ── Open the full-screen viewer ────────────────────────────────────────────────
  const handleView = useCallback((att: Attachment) => {
    setViewer(att);
  }, []);

  // ── Delete (soft) from the workspace library ────────────────────────────────────
  const handleDelete = useCallback((att: Attachment) => {
    setDeletingIds((prev) => new Set(prev).add(att.id));
    deleteAttachment(att.id)
      .then(() => {
        setLibrary((prev) => prev.filter((a) => a.id !== att.id));
        setSelectedIds((prev) => {
          if (!prev.has(att.id)) return prev;
          const next = new Set(prev);
          next.delete(att.id);
          return next;
        });
        setViewer((cur) => (cur?.id === att.id ? null : cur));
        refreshUsage();
        toast.success(`Deleted "${att.name}".`);
      })
      .catch((err: unknown) => {
        toast.error(
          err instanceof Error ? err.message : `Failed to delete "${att.name}".`
        );
      })
      .finally(() => {
        setDeletingIds((prev) => {
          const next = new Set(prev);
          next.delete(att.id);
          return next;
        });
      });
  }, [refreshUsage]);

  // ── Upload from device ────────────────────────────────────────────────────────
  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (files.length === 0) return;
      // Reset so the same file can be re-selected later
      e.target.value = "";

      // Client-side quota pre-check: reject the batch up-front if the running
      // total would blow the workspace limit. The backend enforces this too
      // (E_STORAGE_QUOTA_EXCEEDED) — this is just instant feedback.
      const accepted: File[] = [];
      if (usage) {
        let projected = usage.usedBytes;
        for (const file of files) {
          if (projected + file.size > usage.limitBytes) {
            toast.error(
              `"${file.name}" exceeds the remaining workspace storage. Free up space or remove other files.`
            );
            continue;
          }
          projected += file.size;
          accepted.push(file);
        }
      } else {
        accepted.push(...files);
      }
      if (accepted.length === 0) return;

      const placeholders: PendingUpload[] = accepted.map((f) => ({
        key: nextKey(),
        name: f.name,
        attachment: null,
        status: "uploading",
      }));

      setPending((prev) => [...prev, ...placeholders]);

      accepted.forEach((file, idx) => {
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
            refreshUsage();
          })
          .catch((err: unknown) => {
            const msg =
              err instanceof AttachmentApiError &&
              err.code === "E_STORAGE_QUOTA_EXCEEDED"
                ? `"${file.name}" would exceed the workspace storage limit.`
                : `Failed to upload "${file.name}": ${err instanceof Error ? err.message : "Unknown error"}`;
            toast.error(msg);
            // The server rejected it — re-sync the bar with the true usage.
            refreshUsage();
            setPending((prev) =>
              prev.map((p) =>
                p.key === key ? { ...p, status: "error" } : p
              )
            );
          });
      });
    },
    [usage, refreshUsage]
  );

  // ── Confirm ───────────────────────────────────────────────────────────────────
  const handleConfirm = useCallback(() => {
    onConfirm(Array.from(selectedIds));
    onOpenChange(false);
  }, [selectedIds, onConfirm, onOpenChange]);

  // ── Derived ───────────────────────────────────────────────────────────────────
  const anyUploading = pending.some((p) => p.status === "uploading");
  const selectedCount = selectedIds.size;

  // Storage usage bar (clamped 0–100%). Turns amber ≥75% and red ≥90%.
  const usagePct = usage
    ? Math.min(100, (usage.usedBytes / Math.max(1, usage.limitBytes)) * 100)
    : 0;
  const usageBarColor =
    usagePct >= 90
      ? "bg-red-500"
      : usagePct >= 75
        ? "bg-amber-500"
        : "bg-[#576BFF]";

  return (
    <>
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
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs text-muted-foreground shrink-0">
              {libraryLoading
                ? "Loading library…"
                : `${library.length} file${library.length !== 1 ? "s" : ""} in workspace`}
            </span>
            <select
              value={libraryFilter}
              onChange={(e) => setLibraryFilter(e.target.value as LibraryFilter)}
              aria-label="Filter workspace files"
              className={cn(
                "text-xs font-medium px-2 py-1.5 rounded-lg border bg-transparent cursor-pointer",
                "border-border/50 dark:border-white/10 text-muted-foreground",
                "hover:text-foreground dark:hover:text-white focus:outline-none focus:ring-1 focus:ring-primary/40"
              )}
            >
              <option value="all">All files</option>
              <option value="mail">Mail attachments</option>
            </select>
          </div>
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
                  deleting={deletingIds.has(att.id)}
                  onToggle={handleToggle}
                  onView={handleView}
                  onDelete={handleDelete}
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
        <DialogFooter className="flex-col sm:flex-col gap-3 px-6 py-4 border-t border-border/50 dark:border-white/5 shrink-0">
          {/* Workspace storage usage */}
          <div className="w-full flex items-center gap-3">
            <div
              className="flex-1 h-1.5 rounded-full bg-muted dark:bg-white/10 overflow-hidden"
              role="progressbar"
              aria-label="Workspace storage used"
              aria-valuemin={0}
              aria-valuemax={usage?.limitBytes ?? 0}
              aria-valuenow={usage?.usedBytes ?? 0}
            >
              <div
                className={cn("h-full rounded-full transition-all duration-300", usageBarColor)}
                style={{ width: `${usagePct}%` }}
              />
            </div>
            <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap tabular-nums">
              {usage
                ? `${formatBytes(usage.usedBytes)} / ${formatBytes(usage.limitBytes)} used`
                : "Storage usage…"}
            </span>
          </div>

          {/* Actions */}
          <div className="w-full flex justify-end gap-2">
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
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Full-screen image viewer */}
    <Dialog
      open={!!viewer}
      onOpenChange={(o) => {
        if (!o) setViewer(null);
      }}
    >
      <DialogContent
        overlayClassName="bg-black/80 backdrop-blur-sm"
        className="flex flex-col items-center justify-center w-[calc(100vw-2rem)] max-w-5xl max-h-[92vh] p-0 overflow-hidden bg-transparent border-0 shadow-none"
        showCloseButton={false}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{viewer?.name ?? "Image preview"}</DialogTitle>
          <DialogDescription>Full-screen attachment preview.</DialogDescription>
        </DialogHeader>
        {viewer && (
          <>
            <button
              type="button"
              onClick={() => setViewer(null)}
              aria-label="Close preview"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <X className="w-5 h-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolveAttachmentUrl(viewer)}
              alt={viewer.name}
              className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
            />
            <div className="mt-3 px-4 py-2 rounded-lg bg-black/60 text-white text-sm font-medium max-w-full truncate">
              {viewer.name}
              <span className="text-white/60 ml-2 text-xs">
                {formatBytes(viewer.sizeBytes)}
              </span>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
};
