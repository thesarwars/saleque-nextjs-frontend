"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Loader2, AlertCircle, Pencil, Trash2, X, Check } from "lucide-react";
import { toast } from "sonner";
import Plus from "@/public/assets/saleque-icons/Plus";
import {
  listActivities,
  createActivity,
  editActivity,
  deleteActivity,
} from "@/lib/activity/api";
import type { Activity as ActivityUI } from "@/components/shared/CommonPageDetailsComponent/types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Format an ISO timestamp to a readable date/time string. */
function formatNoteDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }) + ", " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

// ─── Note row ─────────────────────────────────────────────────────────────────

interface NoteRowProps {
  note: ActivityUI;
  onEdit: (note: ActivityUI) => void;
  onDelete: (id: string) => void;
}

const NoteRow = React.memo(({ note, onEdit, onDelete }: NoteRowProps) => {
  return (
    <div className="px-6 py-5 flex flex-col gap-2 group hover:bg-white/5 transition-all">
      <div className="flex items-center justify-between gap-4 w-full">
        <span className="text-xs font-bold text-blue-500 tracking-tight">
          {note.actor?.name ?? "Unknown"}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            {note.occurredAt ? formatNoteDate(note.occurredAt) : note.date}
          </span>
          {/* Edit/Delete — visible on hover */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              title="Edit note"
              onClick={() => onEdit(note)}
              className="p-1 rounded text-muted-foreground hover:text-blue-500 hover:bg-blue-500/10 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Delete note"
              onClick={() => onDelete(note.id)}
              className="p-1 rounded text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
      <p className="text-[13px] font-medium text-foreground dark:text-white/90 leading-relaxed group-hover:text-white transition-colors whitespace-pre-wrap">
        {note.description}
      </p>
    </div>
  );
});

NoteRow.displayName = "NoteRow";

// ─── Inline composer ──────────────────────────────────────────────────────────

interface ComposerProps {
  initialValue?: string;
  placeholder?: string;
  saving: boolean;
  onSave: (body: string) => void;
  onCancel: () => void;
}

const Composer = ({ initialValue = "", placeholder = "Write a note…", saving, onSave, onCancel }: ComposerProps) => {
  const [body, setBody] = useState(initialValue);

  return (
    <div className="px-5 py-4 border-b border-border/50 dark:border-white/5 flex flex-col gap-3">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full bg-transparent border border-border/50 dark:border-white/10 rounded-lg px-3 py-2 text-sm text-foreground dark:text-white placeholder-muted-foreground outline-none focus:border-blue-500 dark:focus:border-blue-500 resize-none transition-colors"
        autoFocus
        disabled={saving}
      />
      <div className="flex items-center gap-2 justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground dark:hover:text-white border border-border/50 dark:border-white/10 rounded-lg hover:bg-white/5 transition-all disabled:opacity-50"
        >
          <X className="w-3.5 h-3.5" />
          Cancel
        </button>
        <button
          type="button"
          onClick={() => { if (body.trim()) onSave(body.trim()); }}
          disabled={saving || !body.trim()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Check className="w-3.5 h-3.5" />
          )}
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────

interface NotesContentProps {
  parentKind: string;
  parentId: string;
}

export const NotesContent = ({ parentKind, parentId }: NotesContentProps) => {
  const [notes, setNotes] = useState<ActivityUI[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Incrementing this value triggers a re-fetch without calling setState in the effect body.
  const [reloadTick, setReloadTick] = useState(0);
  const reload = useCallback(() => setReloadTick((n) => n + 1), []);

  // Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit state
  const [editingNote, setEditingNote] = useState<ActivityUI | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  // ── Fetch notes on mount / when parentKind|parentId|reloadTick change ────────
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);
    listActivities(
      parentKind as "lead" | "account" | "deal" | "task",
      parentId,
      { limit: 50 }
    )
      .then((res) => {
        if (cancelled) return;
        // Filter client-side: backend returns all activity kinds; we only display notes.
        setNotes(res.items.filter((a) => a.type === "notes"));
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setNotes([]);
        setLoading(false);
        setError(err instanceof Error ? err.message : "Failed to load notes.");
      });
    return () => {
      cancelled = true;
    };
  }, [parentKind, parentId, reloadTick]);

  // ── Add note ──────────────────────────────────────────────────────────────────
  const handleAddNote = useCallback(
    async (body: string) => {
      setSaving(true);
      try {
        await createActivity({
          parent_kind: parentKind as "lead" | "account" | "deal" | "task",
          parent_id: parentId,
          kind: "note",
          body,
        });
        toast.success("Note added.");
        setComposerOpen(false);
        reload();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to add note.");
      } finally {
        setSaving(false);
      }
    },
    [parentKind, parentId, reload]
  );

  // ── Edit note ─────────────────────────────────────────────────────────────────
  const handleEditNote = useCallback(
    async (body: string) => {
      if (!editingNote) return;
      setEditSaving(true);
      try {
        await editActivity(editingNote.id, { body });
        toast.success("Note updated.");
        setEditingNote(null);
        reload();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update note.");
      } finally {
        setEditSaving(false);
      }
    },
    [editingNote, reload]
  );

  // ── Delete note ───────────────────────────────────────────────────────────────
  const handleDeleteNote = useCallback(
    async (id: string) => {
      if (!window.confirm("Delete this note? This cannot be undone.")) return;
      try {
        await deleteActivity(id);
        toast.success("Note deleted.");
        reload();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to delete note.");
      }
    },
    [reload]
  );

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight">
          Internal Notes
        </h2>
        {!composerOpen && (
          <button
            type="button"
            onClick={() => { setComposerOpen(true); setEditingNote(null); }}
            className="flex items-center gap-2 text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors p-1.5 rounded-lg hover:bg-blue-500/10 active:scale-95"
          >
            <Plus width={15} height={15} color="currentColor" />
            Add Note
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm divide-y divide-border/50 dark:divide-white/5 overflow-hidden flex-1 h-full min-h-[600px]">
        {/* Inline add composer */}
        {composerOpen && (
          <Composer
            placeholder="Write a note…"
            saving={saving}
            onSave={handleAddNote}
            onCancel={() => setComposerOpen(false)}
          />
        )}

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            <span className="text-sm">Loading notes…</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
            <AlertCircle className="w-6 h-6 text-red-400" />
            <p className="text-sm">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="text-xs text-blue-500 hover:text-blue-400 font-medium"
            >
              Retry
            </button>
          </div>
        ) : notes.length === 0 && !composerOpen ? (
          <div className="py-20 text-center text-muted-foreground italic font-medium">
            No notes added yet
          </div>
        ) : (
          <div>
            {notes.map((note) =>
              editingNote?.id === note.id ? (
                <div key={note.id} className="px-5 py-4 border-b border-border/50 dark:border-white/5">
                  <Composer
                    initialValue={note.description}
                    placeholder="Edit note…"
                    saving={editSaving}
                    onSave={handleEditNote}
                    onCancel={() => setEditingNote(null)}
                  />
                </div>
              ) : (
                <NoteRow
                  key={note.id}
                  note={note}
                  onEdit={setEditingNote}
                  onDelete={handleDeleteNote}
                />
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};
