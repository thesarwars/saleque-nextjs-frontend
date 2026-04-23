"use client";

import React, { useRef } from "react";
import { Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadButtonProps {
  onFilesAdd: (files: File[]) => void;
  className?: string;
}

/**
 * FileUploadButton — child component for the RichTextEditor toolbar.
 * Renders a hidden <input type="file" multiple /> and a visible Paperclip
 * icon button to trigger it. The onMouseDown preventDefault prevents the
 * editor from losing focus when the button is clicked.
 */
export const FileUploadButton = ({ onFilesAdd, className }: FileUploadButtonProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) {
      onFilesAdd(files);
    }
    // Reset so the same file(s) can be re-selected
    e.target.value = "";
  };

  return (
    <>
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
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleClick}
        title="Upload Files"
        className={cn(
          "p-1.5 rounded transition-colors shrink-0",
          "text-muted-foreground hover:bg-muted dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white",
          className
        )}
      >
        <Paperclip className="w-4 h-4" />
      </button>
    </>
  );
};
