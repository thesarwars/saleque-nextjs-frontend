"use client";

import React, { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import ColorPicker from "./ColorPicker";
import { PipelineStatus } from "./PipelinesDemoData";
import { usePermission } from "@/lib/permissions/usePermission";

interface PipelineStatusBarProps {
  status: PipelineStatus;
  onUpdate: (id: string, updates: Partial<PipelineStatus>) => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
}

const PipelineStatusBar = ({
  status,
  onUpdate,
  onDelete,
  disabled,
}: PipelineStatusBarProps) => {
  const canManage = usePermission("manage:pipeline:workspace");
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(status.name);
  const [editColor, setEditColor] = useState(status.color);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: status.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleSave = () => {
    if (editName.trim()) {
      onUpdate(status.id, { name: editName, color: editColor });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditName(status.name);
    setEditColor(status.color);
    setIsEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-2 sm:gap-4 bg-muted/30 dark:bg-[#1a1a1a] border border-border dark:border-white/5 rounded-xl p-3 group transition-all",
        isDragging && "opacity-50 ring-2 ring-primary/50 z-50",
        isEditing && "border-primary/50"
      )}
    >
      {/* Drag Handle — only draggable with manage permission */}
      <div
        {...(canManage ? attributes : {})}
        {...(canManage ? listeners : {})}
        className={cn(
          "text-muted-foreground transition-colors p-1 flex items-center justify-center translate-y-px",
          canManage
            ? "cursor-grab active:cursor-grabbing hover:text-foreground"
            : "cursor-not-allowed opacity-50",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <GripVertical size={18} />
      </div>

      {/* Color Picker / Indicator - using a fixed height container to anchor alignment */}
      <div className="shrink-0 flex items-center h-6">
        <ColorPicker
          color={isEditing ? editColor : status.color}
          onChange={(newColor) => (isEditing ? setEditColor(newColor) : onUpdate(status.id, { color: newColor }))}
          disabled={!canManage || (status.isDefault && !isEditing)}
        />
      </div>

      {/* Name Display / Input - aligned to the same h-6 baseline */}
      <div className="flex-1 min-w-0 flex items-center h-6">
        {isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="w-full bg-transparent border-none outline-none text-foreground dark:text-white placeholder-muted-foreground focus:ring-0 p-0 text-sm font-medium h-full leading-none"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
              if (e.key === "Escape") handleCancel();
            }}
          />
        ) : (
          <span className="text-sm font-medium text-foreground dark:text-white truncate leading-none pt-px">
            {status.name}
          </span>
        )}
      </div>

      {/* Actions — hidden entirely without manage permission */}
      {canManage && (
      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
        {isEditing ? (
          <>
            <button
              onClick={handleSave}
              className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"
              title="Save"
            >
              <Check size={18} />
            </button>
            <button
              onClick={handleCancel}
              className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
              title="Cancel"
            >
              <X size={18} />
            </button>
          </>
        ) : (
          <>
            {!status.isDefault && (
              <>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/5 rounded-lg transition-colors"
                  title="Edit"
                >
                  <Pencil size={18} />
                </button>
                <button
                  onClick={() => onDelete(status.id)}
                  className="p-2 text-red-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
          </>
        )}
      </div>
      )}
    </div>
  );
};

export default PipelineStatusBar;
