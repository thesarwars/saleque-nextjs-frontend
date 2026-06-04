"use client";

import React, { useCallback, useState, useEffect } from "react";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import { EditorContent } from "@tiptap/react";
import { EditorToolbar } from "./EditorToolbar";
import { FilePreview } from "./FilePreview";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
  maxHeight?: string;
  showAttachments?: boolean;
  onFilesChange?: (files: File[]) => void;
}

export const RichTextEditor = ({
  value,
  onChange,
  placeholder,
  minHeight = "150px",
  maxHeight = "300px",
  showAttachments = true,
  onFilesChange,
}: RichTextEditorProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);

  const editor = useTipTapEditor({
    initialContent: value,
    onUpdate: onChange,
    placeholder: placeholder || "Write message...",
    minHeight,
    maxHeight,
  });

  // Watch files and notify parent if onFilesChange provided
  useEffect(() => {
    if (onFilesChange) {
      onFilesChange(files);
    }
  }, [files, onFilesChange]);

  const handleFilesAdd = useCallback((newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles]);

    const previewPromises = newFiles.map((file) => {
      return new Promise<string | null>((resolve) => {
        if (!file.type.startsWith("image/")) {
          resolve(null);
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result as string);
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(previewPromises).then((results) => {
      setPreviews((prev) => [...prev, ...results]);
    });
  }, []);

  const handleFileRemove = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  }, []);

  if (!editor) return null;

  return (
    <div className="w-full flex flex-col border border-border/50 dark:border-white/10 rounded-xl overflow-visible bg-white dark:bg-[#1d1d1d] focus-within:ring-1 focus-within:ring-blue-500/30 transition-all">
      {/* Toolbar */}
      <div className="rounded-t-xl overflow-visible">
        <EditorToolbar
          editor={editor}
          onFilesAdd={handleFilesAdd}
          showAttachments={showAttachments}
        />
      </div>

      {/* Editor Content Area */}
      <div className="flex-1 flex flex-col rounded-b-xl overflow-hidden">
        <div className="flex-1 bg-white dark:bg-[#1d1d1d]">
          <EditorContent editor={editor} className="p-0!" />
        </div>

        {/* File preview strip */}
        {showAttachments && (
          <FilePreview
            files={files}
            previews={previews}
            onRemove={handleFileRemove}
          />
        )}
      </div>
    </div>
  );
};
export default RichTextEditor;
