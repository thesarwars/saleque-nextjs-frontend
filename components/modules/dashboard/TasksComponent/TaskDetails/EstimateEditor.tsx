"use client";

import React, { useState } from "react";
import { Check, X, Pencil } from "lucide-react";
import { formatSeconds } from "../TasksTableRow";

interface EstimateEditorProps {
  seconds: number | null;
  /** Persist the new estimate (null clears it). Rejects on failure. */
  onSave: (seconds: number | null) => Promise<void>;
  /** When true, render display-only (e.g. completed/terminal task). */
  readOnly?: boolean;
}

const inputCls =
  "w-12 text-center tabular-nums rounded-md border border-border/60 dark:border-white/20 bg-transparent px-1 py-0.5 text-xs text-foreground dark:text-white outline-none focus:border-foreground/40 dark:focus:border-white/40 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

const EstimateEditor = ({ seconds, onSave, readOnly }: EstimateEditorProps) => {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");

  const open = () => {
    const total = seconds ?? 0;
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    setHours(h ? String(h) : "");
    setMinutes(m ? String(m) : "");
    setEditing(true);
  };

  const handleSave = async () => {
    const total = (Number(hours) || 0) * 3600 + (Number(minutes) || 0) * 60;
    setSaving(true);
    try {
      await onSave(total > 0 ? total : null);
      setEditing(false);
    } catch {
      // Parent surfaces the error toast; keep the editor open so the user can retry.
    } finally {
      setSaving(false);
    }
  };

  if (readOnly) {
    return <span>Estimate: {formatSeconds(seconds)}</span>;
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={open}
        className="group inline-flex items-center gap-1 hover:text-foreground dark:hover:text-white transition-colors"
        aria-label="Edit estimate"
      >
        <span>Estimate: {formatSeconds(seconds)}</span>
        <Pencil className="w-3 h-3 opacity-0 group-hover:opacity-60 transition-opacity" />
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <span>Estimate:</span>
      <input
        type="number"
        min={0}
        value={hours}
        onChange={(e) => setHours(e.target.value)}
        placeholder="0"
        className={inputCls}
        aria-label="Estimate hours"
        autoFocus
      />
      <span>h</span>
      <input
        type="number"
        min={0}
        max={59}
        value={minutes}
        onChange={(e) => setMinutes(e.target.value)}
        placeholder="0"
        className={inputCls}
        aria-label="Estimate minutes"
      />
      <span>m</span>
      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="p-0.5 text-emerald-500 hover:text-emerald-400 disabled:opacity-50 transition-colors"
        aria-label="Save estimate"
      >
        <Check className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setEditing(false)}
        disabled={saving}
        className="p-0.5 text-muted-foreground hover:text-foreground dark:hover:text-white disabled:opacity-50 transition-colors"
        aria-label="Cancel"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </span>
  );
};

export default EstimateEditor;
