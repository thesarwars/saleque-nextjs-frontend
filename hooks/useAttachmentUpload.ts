"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { uploadAttachment, deleteAttachment } from "@/lib/attachment/api";
import { attachmentDownloadUrl } from "@/lib/attachment/api";

// ─── Per-file upload state ────────────────────────────────────────────────────

export type UploadStatus = "uploading" | "done" | "error";

export interface UploadedFile {
  /** Client-side key for React list rendering (stable across status changes). */
  key: string;
  /** Backend attachment id — undefined while uploading or on error. */
  id: string | undefined;
  name: string;
  mimeType: string;
  sizeBytes: number;
  /** Proxied download / preview URL — undefined until upload succeeds. */
  url: string | undefined;
  status: UploadStatus;
}

// ─── Hook return ─────────────────────────────────────────────────────────────

export interface UseAttachmentUploadReturn {
  /** Current list of pending/completed/failed uploads. */
  files: UploadedFile[];
  /** Call with the files selected by the user. Each file is uploaded immediately. */
  addFiles: (incoming: File[]) => void;
  /**
   * Remove a file chip.  If the upload already succeeded the backend record is
   * deleted (soft-delete).  Fails silently if the delete errors — the attachment
   * stays temporary and will be garbage-collected by the backend.
   */
  removeFile: (key: string) => void;
  /** Attachment ids that are ready to be linked (status === "done"). */
  attachmentIds: string[];
  /** True while at least one file is still uploading. */
  uploading: boolean;
  /** Reset the list (e.g. after the modal closes). */
  reset: () => void;
}

let _keyCounter = 0;
function nextKey(): string {
  return `att-${++_keyCounter}`;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAttachmentUpload(): UseAttachmentUploadReturn {
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const addFiles = useCallback((incoming: File[]) => {
    if (incoming.length === 0) return;

    // Add placeholder entries immediately so chips appear at once.
    const placeholders: UploadedFile[] = incoming.map((f) => ({
      key: nextKey(),
      id: undefined,
      name: f.name,
      mimeType: f.type || "application/octet-stream",
      sizeBytes: f.size,
      url: undefined,
      status: "uploading",
    }));

    setFiles((prev) => [...prev, ...placeholders]);

    // Upload each file independently, updating its entry by key.
    incoming.forEach((file, idx) => {
      const key = placeholders[idx].key;
      uploadAttachment(file)
        .then((att) => {
          setFiles((prev) =>
            prev.map((entry) =>
              entry.key === key
                ? {
                    ...entry,
                    id: att.id,
                    // Always render via the BFF proxy path; the backend's `url`
                    // is its own /api/internal path the browser can't reach.
                    url: attachmentDownloadUrl(att.id),
                    status: "done",
                  }
                : entry
            )
          );
        })
        .catch(() => {
          toast.error(`Failed to upload "${file.name}".`);
          setFiles((prev) =>
            prev.map((entry) =>
              entry.key === key ? { ...entry, status: "error" } : entry
            )
          );
        });
    });
  }, []);

  const removeFile = useCallback((key: string) => {
    setFiles((prev) => {
      const entry = prev.find((f) => f.key === key);
      // Best-effort backend delete; ignore failures — temporary attachments are
      // garbage-collected by the backend automatically.
      if (entry?.id && entry.status === "done") {
        deleteAttachment(entry.id).catch(() => {
          /* silent */
        });
      }
      return prev.filter((f) => f.key !== key);
    });
  }, []);

  const reset = useCallback(() => {
    setFiles([]);
  }, []);

  const attachmentIds = files
    .filter((f) => f.status === "done" && f.id !== undefined)
    .map((f) => f.id as string);

  const uploading = files.some((f) => f.status === "uploading");

  return { files, addFiles, removeFile, attachmentIds, uploading, reset };
}
