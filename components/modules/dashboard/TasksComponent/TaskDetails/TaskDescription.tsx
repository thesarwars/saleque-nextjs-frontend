"use client";

import { useState } from "react";

import { Label } from "@/components/ui/label";
import { RichTextEditor } from "../AddTaskModal/RichTextEditor";

interface TaskDescriptionProps {
  description?: string;
  onSave?: (newDescription: string) => void;
}

const TaskDescription = ({ description = "", onSave }: TaskDescriptionProps) => {
  const [isEditing, setIsEditing] = useState(!description);
  const [tempDescription, setTempDescription] = useState(description);

  const handleSave = () => {
    onSave?.(tempDescription);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setTempDescription(description);
    if (description) {
      setIsEditing(false);
    }
  };

  if (!isEditing) {
    return (
      <div className="space-y-3">
        <Label className="text-[12px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
          Description
        </Label>
        <div
          className="text-sm text-foreground dark:text-white/80 leading-relaxed cursor-pointer [&_ul]:list-disc [&_ul]:ml-6 [&_ol]:list-decimal [&_ol]:ml-6 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-bold [&_p]:mb-2 [&_a]:text-blue-600 [&_a]:underline line-clamp-6"
          onClick={() => setIsEditing(true)}
          // description is HTML produced by TipTap and stored in our own backend —
          // no user-supplied arbitrary HTML from untrusted external sources enters here.
          dangerouslySetInnerHTML={{ __html: description }}
        />
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="text-xs text-blue-500 font-medium hover:underline mt-1"
        >
          Edit description
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="space-y-3">
        <Label className="text-[12px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
          Description
        </Label>
        <RichTextEditor
          value={tempDescription}
          onChange={setTempDescription}
          placeholder="Write task description..."
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-blue-500 text-white text-xs font-bold rounded-lg hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-blue-500/20"
        >
          Save
        </button>
        <button
          onClick={handleCancel}
          className="px-6 py-2 border border-border/50 dark:border-white/20 text-foreground dark:text-white text-xs font-bold rounded-lg hover:bg-white/5 transition-all active:scale-95"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default TaskDescription;
