"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Loader2,
  Mail,
  MailOpen,
  RotateCcw,
  Star,
  StarOff,
  Trash2,
  X,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { FolderName, MailBulkAction } from "@/lib/mail/types";

interface MailListToolbarProps {
  folder: FolderName;
  /** Rows on the current page — select-all ticks this page only, never the whole folder. */
  visibleCount: number;
  selectedCount: number;
  onToggleSelectAll: () => void;
  onClearSelection: () => void;
  /** Runs the bulk action against the current selection (MailContext -> POST /mail/threads/bulk). */
  onBulkAction: (action: MailBulkAction) => Promise<void>;
  /** Bin only — hidden when the Bin is empty. */
  showEmptyBin: boolean;
  onEmptyBin: () => void;
}

const ACTION_BUTTON =
  "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 dark:hover:bg-white/5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed";

/**
 * The list's action row: select-all for the current page, the bulk actions
 * for whatever is ticked, and (in the Bin) Empty Bin.
 *
 * Destructive-forever actions — Empty Bin, and Delete while already IN the
 * Bin (which purges rather than bins) — use the existing "click again to
 * confirm" pattern from components/modules/dashboard/Trash/TrashHeader.tsx.
 * Deleting from any other folder just moves to the Bin and is reversible, so
 * it fires immediately.
 */
export const MailListToolbar = ({
  folder,
  visibleCount,
  selectedCount,
  onToggleSelectAll,
  onClearSelection,
  onBulkAction,
  showEmptyBin,
  onEmptyBin,
}: MailListToolbarProps) => {
  const [busy, setBusy] = useState(false);
  const [confirmingEmpty, setConfirmingEmpty] = useState(false);
  const [confirmingPurge, setConfirmingPurge] = useState(false);

  const inBin = folder === "bin";
  const hasSelection = selectedCount > 0;
  const allSelected = visibleCount > 0 && selectedCount >= visibleCount;

  const run = async (action: MailBulkAction) => {
    setBusy(true);
    try {
      await onBulkAction(action);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteClick = () => {
    if (!inBin) {
      // Moves to the Bin — reversible, so no confirmation step.
      run("delete");
      return;
    }
    if (!confirmingPurge) {
      setConfirmingPurge(true);
      return;
    }
    setConfirmingPurge(false);
    run("delete");
  };

  const handleEmptyBinClick = () => {
    if (!confirmingEmpty) {
      setConfirmingEmpty(true);
      return;
    }
    setConfirmingEmpty(false);
    onEmptyBin();
  };

  return (
    <div className="flex items-center gap-2 px-4 py-2 border-b border-border/60 dark:border-border/40 shrink-0">
      <Checkbox
        checked={allSelected}
        disabled={visibleCount === 0 || busy}
        onCheckedChange={onToggleSelectAll}
        aria-label="Select all conversations on this page"
      />

      {hasSelection ? (
        <>
          <span className="text-xs font-semibold text-foreground ml-1">
            {selectedCount} selected
          </span>
          <div className="w-px h-4 bg-border dark:bg-white/10 mx-1" />

          {!inBin && (
            <>
              <button className={ACTION_BUTTON} disabled={busy} onClick={() => run("read")}>
                <MailOpen size={13} />
                <span className="hidden sm:inline">Read</span>
              </button>
              <button className={ACTION_BUTTON} disabled={busy} onClick={() => run("unread")}>
                <Mail size={13} />
                <span className="hidden sm:inline">Unread</span>
              </button>
              {folder === "important" ? (
                <button
                  className={ACTION_BUTTON}
                  disabled={busy}
                  onClick={() => run("not_important")}
                >
                  <StarOff size={13} />
                  <span className="hidden sm:inline">Not important</span>
                </button>
              ) : (
                <button className={ACTION_BUTTON} disabled={busy} onClick={() => run("important")}>
                  <Star size={13} />
                  <span className="hidden sm:inline">Important</span>
                </button>
              )}
            </>
          )}

          {inBin && (
            <button className={ACTION_BUTTON} disabled={busy} onClick={() => run("restore")}>
              <RotateCcw size={13} />
              <span className="hidden sm:inline">Restore</span>
            </button>
          )}

          <button
            className={cn(
              ACTION_BUTTON,
              "text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300",
              confirmingPurge && "bg-red-600 dark:bg-red-700 text-white hover:text-white"
            )}
            disabled={busy}
            onClick={handleDeleteClick}
            onBlur={() => setTimeout(() => setConfirmingPurge(false), 200)}
          >
            {confirmingPurge ? <AlertTriangle size={13} /> : <Trash2 size={13} />}
            <span className="hidden sm:inline">
              {confirmingPurge ? "Click again to confirm" : inBin ? "Delete forever" : "Delete"}
            </span>
          </button>

          {busy && <Loader2 size={14} className="animate-spin text-muted-foreground" />}

          <button
            onClick={onClearSelection}
            disabled={busy}
            className="ml-auto p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Clear selection"
          >
            <X size={14} />
          </button>
        </>
      ) : (
        <span className="text-xs text-muted-foreground ml-1">Select all</span>
      )}

      {inBin && showEmptyBin && !hasSelection && (
        <button
          onClick={handleEmptyBinClick}
          onBlur={() => setTimeout(() => setConfirmingEmpty(false), 200)}
          className={cn(
            "ml-auto flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap border",
            confirmingEmpty
              ? "bg-red-600 dark:bg-red-700 text-white border-red-600 dark:border-red-700"
              : "text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-950/20"
          )}
        >
          {confirmingEmpty ? <AlertTriangle size={13} /> : <Trash2 size={13} />}
          <span>{confirmingEmpty ? "Click again to confirm" : "Empty Bin"}</span>
        </button>
      )}
    </div>
  );
};
export default MailListToolbar;
