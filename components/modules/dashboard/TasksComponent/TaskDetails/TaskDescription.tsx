"use client";

import  { useState } from "react";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TaskDescriptionProps {
  description?: string;
  onSave?: (newDescription: string) => void;
}

const TaskDescription = ({ description = "", onSave }: TaskDescriptionProps) => {
  const [isEditing, setIsEditing] = useState(!description);
  const [tempDescription, setTempDescription] = useState(description);
  const TRUNCATION_LIMIT = 150;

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
    const isLong = description.length > TRUNCATION_LIMIT;
    const displayDescription = isLong 
      ? `${description.substring(0, TRUNCATION_LIMIT)}...` 
      : description;

    return (
      <div className="space-y-3">
        <Label className="text-[12px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
          Description
        </Label>
        <div 
          className="text-sm text-foreground dark:text-white/80 leading-relaxed cursor-pointer group"
          onClick={() => setIsEditing(true)}
        >
          {displayDescription}
          {isLong && (
            <span className="text-blue-500 font-bold ml-1 hover:underline">
              more...
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="space-y-3">
        <Label className="text-[12px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
          Description
        </Label>
        <Textarea
          value={tempDescription}
          onChange={(e) => setTempDescription(e.target.value)}
          placeholder="Write task description..."
          className="min-h-[120px] bg-white dark:bg-[#111111] border-border/50 dark:border-white/10 focus:border-blue-500 focus:ring-blue-500/20 rounded-xl transition-all resize-none p-4 text-sm"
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
