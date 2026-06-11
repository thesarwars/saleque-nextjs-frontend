"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Download, Loader2, Tag, Trash2, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DeleteConfirmationModal from "@/components/shared/CommonPageComponent/DeleteConfirmationModal";
import { listMembers } from "@/lib/workspace/api";
import type { MemberItem } from "@/lib/workspace/types";
import { getActiveWorkspaceId } from "@/lib/auth/userProfile";

interface BulkActionsToolbarProps {
  /** Number of selected rows; toolbar hides itself at 0. */
  count: number;
  recordLabel: string; // "lead" | "account" — for copy only
  onClear: () => void;
  onTag: (tagName: string) => Promise<void>;
  onAssign: (userId: string) => Promise<void>;
  onExport: () => Promise<void>;
  onDelete: () => Promise<void>;
}

export const BulkActionsToolbar = ({
  count,
  recordLabel,
  onClear,
  onTag,
  onAssign,
  onExport,
  onDelete,
}: BulkActionsToolbarProps) => {
  const [busy, setBusy] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const [tagName, setTagName] = useState("");
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (count === 0) return;
    const ws = getActiveWorkspaceId();
    if (!ws) return;
    listMembers(ws)
      .then((res) => setMembers(res.members.filter((m) => m.status === "active")))
      .catch(() => {});
  }, [count > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  if (count === 0) return null;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 px-4 py-2.5 mb-4 rounded-xl border border-border/60 dark:border-white/10 bg-white dark:bg-[#161615] shadow-sm animate-in fade-in slide-in-from-top-1 duration-200">
        <span className="text-sm font-semibold text-foreground dark:text-white">
          {count} selected
        </span>
        <div className="w-px h-5 bg-border dark:bg-white/10" />

        {/* Tag */}
        <Popover open={tagOpen} onOpenChange={setTagOpen}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" disabled={busy} className="gap-1.5 h-8 text-xs font-semibold">
              <Tag className="w-3.5 h-3.5" /> Tag
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-3" align="start">
            <p className="text-xs font-semibold text-foreground dark:text-white mb-2">
              Apply tag to {count} {recordLabel}{count > 1 ? "s" : ""}
            </p>
            <div className="flex gap-2">
              <Input
                value={tagName}
                onChange={(e) => setTagName(e.target.value)}
                placeholder="Tag name…"
                className="h-8 text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && tagName.trim()) {
                    setTagOpen(false);
                    run(() => onTag(tagName.trim())).then(() => setTagName(""));
                  }
                }}
              />
              <Button
                size="sm"
                className="h-8"
                disabled={!tagName.trim() || busy}
                onClick={() => {
                  setTagOpen(false);
                  run(() => onTag(tagName.trim())).then(() => setTagName(""));
                }}
              >
                Apply
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {/* Assign owner */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" disabled={busy} className="gap-1.5 h-8 text-xs font-semibold">
              <UserPlus className="w-3.5 h-3.5" /> Assign
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56 max-h-64 overflow-y-auto">
            {members.length === 0 ? (
              <DropdownMenuItem disabled className="text-xs text-muted-foreground">
                No members found
              </DropdownMenuItem>
            ) : (
              members.map((m) => (
                <DropdownMenuItem
                  key={m.user_id}
                  className="text-sm cursor-pointer"
                  onClick={() => run(() => onAssign(m.user_id))}
                >
                  {m.full_name || m.email}
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Export */}
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          className="gap-1.5 h-8 text-xs font-semibold"
          onClick={() => run(onExport)}
        >
          <Download className="w-3.5 h-3.5" /> Export
        </Button>

        {/* Delete */}
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          className="gap-1.5 h-8 text-xs font-semibold text-red-500 hover:text-red-600"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete
        </Button>

        {busy && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}

        <button
          onClick={onClear}
          className="ml-auto p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/5 transition-colors"
          aria-label="Clear selection"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <DeleteConfirmationModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false);
          run(onDelete);
        }}
        message={`Are you sure you want to delete ${count} ${recordLabel}${count > 1 ? "s" : ""}? This cannot be undone from the UI.`}
      />
    </>
  );
};
