"use client";

import React, { useState } from "react";
import { GripVertical, Check, X, Plus } from "lucide-react";
import ColorPicker from "./ColorPicker";
import { usePermission } from "@/lib/permissions/usePermission";


interface NewPipelineStatusInputProps {
  onAdd: (status: { name: string; color: string }) => void;
}

const NewPipelineStatusInput = ({ onAdd }: NewPipelineStatusInputProps) => {
  const canManage = usePermission("manage:pipeline:workspace");
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#10B981");

  // Read-only users can't add stages.
  if (canManage === false) return null;

  const handleAdd = () => {
    if (name.trim()) {
      onAdd({ name, color });
      setName("");
      setIsAdding(false);
    }
  };

  const handleCancel = () => {
    setName("");
    setIsAdding(false);
  };

  if (!isAdding) {
    return (
      <button
        onClick={() => setIsAdding(true)}
        className="w-full flex items-center justify-center gap-2 py-4 border-2 border-dashed border-border dark:border-white/5 rounded-xl text-muted-foreground hover:text-foreground hover:border-foreground/20 hover:bg-muted/30 transition-all group"
      >
        <Plus size={18} className="group-hover:scale-110 transition-transform" />
        <span className="text-sm font-semibold">Add Status</span>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-4 bg-white dark:bg-[#1a1a1a] border border-primary/30 rounded-xl p-3 shadow-lg animate-in fade-in slide-in-from-top-1 duration-200">
      <div className="text-muted-foreground p-1 opacity-50">
        <GripVertical size={20} />
      </div>

      <div className="shrink-0">
        <ColorPicker color={color} onChange={setColor} />
      </div>

      <div className="flex-1 min-w-0">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New status name..."
          className="w-full bg-transparent border-none outline-none text-foreground dark:text-white placeholder-muted-foreground focus:ring-0 p-0 text-sm font-medium"
          autoFocus
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAdd();
            if (e.key === "Escape") handleCancel();
          }}
        />
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={handleAdd}
          disabled={!name.trim()}
          className="p-2 text-green-500 hover:bg-green-500/10 rounded-lg transition-colors disabled:opacity-30"
          title="Add"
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
      </div>
    </div>
  );
};

export default NewPipelineStatusInput;
