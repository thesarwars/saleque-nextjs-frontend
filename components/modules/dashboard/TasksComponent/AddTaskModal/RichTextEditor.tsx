"use client";

import React, { useCallback, useState } from "react";
import { useTipTapEditor } from "@/hooks/useTipTapEditor";
import { EditorContent } from "@tiptap/react";
import { TaskEditorToolbar } from "./TaskEditorToolbar";
import { FilePreview } from "./FilePreview";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}


export const RichTextEditor = ({ value, onChange, placeholder }: RichTextEditorProps) => {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<(string | null)[]>([]);

  const editor = useTipTapEditor({
    initialContent: value,
    onUpdate: onChange,
    placeholder: placeholder || "Write task description...",
    minHeight: "150px",
    maxHeight: "300px",
  });

  // Wrap callbacks in useCallback to prevent unnecessary re-renders of child components
  const handleFilesAdd = useCallback((newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles]);

    // Generate Base64 previews for images using FileReader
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
      {/* Toolbar (primary + collapsible advanced row) */}
      <div className="rounded-t-xl overflow-visible">
        <TaskEditorToolbar editor={editor} onFilesAdd={handleFilesAdd} />
      </div>

      {/* Content Area and Files Strip grouped for bottom rounding sanity */}
      <div className="flex-1 flex flex-col rounded-b-xl overflow-hidden">
        {/* TipTap editor content area */}
        <div className="flex-1 bg-white dark:bg-[#1d1d1d]">
          <EditorContent editor={editor} className="min-h-[150px] p-0!" />
        </div>

        {/* File attachment preview strip */}
        <FilePreview files={files} previews={previews} onRemove={handleFileRemove} />
      </div>
    </div>
  );
};
