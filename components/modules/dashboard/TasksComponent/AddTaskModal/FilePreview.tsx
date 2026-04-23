"use client";

import React from "react";
import { X, FileText, Image as ImageIcon, File } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

interface FilePreviewProps {
  files: File[];
  previews: (string | null)[];
  onRemove: (index: number) => void;
  className?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(file: File) {
  if (file.type.startsWith("image/")) return <ImageIcon className="w-4 h-4" />;
  if (file.type.includes("pdf") || file.type.includes("text"))
    return <FileText className="w-4 h-4" />;
  return <File className="w-4 h-4" />;
}

// ─── Single file item with image preview ──────────────────────────────────────
interface FileItemProps {
  file: File;
  index: number;
  preview: string | null;
  onRemove: (index: number) => void;
}

const FileItem = React.memo(({ file, index, preview, onRemove }: FileItemProps) => {
  return (
    <div className="relative flex items-center gap-2 bg-muted/40 dark:bg-white/5 border border-border/50 dark:border-white/10 rounded-lg px-3 py-2 min-w-0 group max-w-[180px]">
      {/* Thumbnail or icon */}
      {preview ? (
        <Image
          src={preview}
          alt={file.name}
          width={32}
          height={32}
          unoptimized
          className="w-8 h-8 rounded object-cover shrink-0"
        />
      ) : (
        <span className="text-muted-foreground shrink-0">
          {getFileIcon(file)}
        </span>
      )}

      {/* Name + size */}
      <div className="flex flex-col min-w-0 flex-1">
        <span
          className="text-xs font-medium text-foreground dark:text-white truncate"
          title={file.name}
        >
          {file.name}
        </span>
        <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
          {formatFileSize(file.size)}
        </span>
      </div>

      {/* Remove button — visible on group hover */}
      <button
        type="button"
        onClick={() => onRemove(index)}
        title="Remove file"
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

FileItem.displayName = "FileItem";

export const FilePreview = ({ files, previews, onRemove, className }: FilePreviewProps) => {
  if (files.length === 0) return null;

  return (
    <div
      className={cn(
        "flex flex-wrap gap-2 px-3 py-2.5 border-t border-border/50 dark:border-white/5 bg-gray-50/30 dark:bg-[#171716]/50",
        className
      )}
    >
      {files.map((file, index) => (
        <FileItem
          key={`${file.name}-${file.size}`}
          file={file}
          index={index}
          preview={previews[index]}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
};
