"use client";

import React, { useRef, useState } from "react";
import { Paperclip, X, FileText, File, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UploadedFile } from "@/hooks/useAttachmentUpload";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.startsWith("image/")) return null; // thumbnail rendered instead
  if (mimeType.includes("pdf") || mimeType.startsWith("text/"))
    return <FileText className="w-4 h-4" />;
  return <File className="w-4 h-4" />;
}

// ─── Single chip ─────────────────────────────────────────────────────────────

interface ChipProps {
  file: UploadedFile;
  onRemove: (key: string) => void;
}

const AttachmentChip = React.memo(({ file, onRemove }: ChipProps) => {
  const isImage = file.mimeType.startsWith("image/");
  const isDone = file.status === "done";
  const isError = file.status === "error";
  // Fall back to the file-type icon if the thumbnail fails to load.
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={cn(
        "relative flex items-center gap-2 border rounded-lg px-3 py-2 min-w-0 group max-w-[180px]",
        "bg-muted/40 dark:bg-white/5 border-border/50 dark:border-white/10",
        isError && "border-red-400/50 dark:border-red-400/30 bg-red-50/40 dark:bg-red-400/5"
      )}
    >
      {/* Thumbnail / icon / spinner */}
      {file.status === "uploading" ? (
        <Loader2 className="w-4 h-4 shrink-0 animate-spin text-muted-foreground" />
      ) : isImage && isDone && file.url && !imgError ? (
        // Plain <img>: presigned S3 URLs use arbitrary hosts + query sigs that
        // next/image's hostname allowlist can't easily accommodate.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={file.url}
          alt={file.name}
          width={32}
          height={32}
          className="w-8 h-8 rounded object-cover shrink-0"
          onError={() => setImgError(true)}
        />
      ) : (
        <span className={cn("shrink-0", isError ? "text-red-400" : "text-muted-foreground")}>
          <FileIcon mimeType={file.mimeType} />
        </span>
      )}

      {/* Name + size */}
      <div className="flex flex-col min-w-0 flex-1">
        <span
          className={cn(
            "text-xs font-medium truncate",
            isError
              ? "text-red-500 dark:text-red-400"
              : "text-foreground dark:text-white"
          )}
          title={file.name}
        >
          {file.name}
        </span>
        <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
          {isError ? "Upload failed" : formatBytes(file.sizeBytes)}
        </span>
      </div>

      {/* Remove button — visible on group hover */}
      <button
        type="button"
        onClick={() => onRemove(file.key)}
        title="Remove attachment"
        className={cn(
          "absolute -top-1.5 -right-1.5 shrink-0 w-4 h-4 rounded-full flex items-center justify-center",
          "bg-white dark:bg-[#232323] border border-border dark:border-white/20 shadow-sm",
          "text-muted-foreground hover:text-red-500 transition-colors",
          "opacity-0 group-hover:opacity-100 transition-opacity"
        )}
      >
        <X className="w-2.5 h-2.5" />
      </button>
    </div>
  );
});

AttachmentChip.displayName = "AttachmentChip";

// ─── Main uploader ────────────────────────────────────────────────────────────

interface AttachmentUploaderProps {
  files: UploadedFile[];
  onFilesAdd: (files: File[]) => void;
  onRemove: (key: string) => void;
  className?: string;
  /** Label shown next to the paperclip. Defaults to "Attach Files". */
  label?: string;
}

/**
 * Shared uploader widget: a paperclip trigger + file chip list.
 * Wire to `useAttachmentUpload()` for state management.
 */
export const AttachmentUploader = ({
  files,
  onFilesAdd,
  onRemove,
  className,
  label = "Attach Files",
}: AttachmentUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length > 0) onFilesAdd(selected);
    // Reset so the same file can be re-selected
    e.target.value = "";
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* Trigger row */}
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleChange}
          tabIndex={-1}
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex items-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg border transition-colors",
            "border-border/50 dark:border-white/10",
            "text-muted-foreground hover:text-foreground dark:hover:text-white",
            "hover:bg-muted dark:hover:bg-white/5"
          )}
        >
          <Paperclip className="w-4 h-4 shrink-0" />
          {label}
        </button>
      </div>

      {/* Chip strip */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {files.map((f) => (
            <AttachmentChip key={f.key} file={f} onRemove={onRemove} />
          ))}
        </div>
      )}
    </div>
  );
};
