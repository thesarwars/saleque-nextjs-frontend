"use client";

import React, { useState, useRef } from "react";
import Email from "@/public/assets/saleque-icons/Email";
import FileText from "@/public/assets/saleque-icons/FileText";
import LeadChart from "@/public/assets/saleque-icons/LeadChart";
import CallIcon from "@/public/assets/saleque-icons/Call";
import MeetingIcon from "@/public/assets/saleque-icons/Meeting";
import NotesIcon from "@/public/assets/saleque-icons/Notes";
import CheckSquareIcon from "@/public/assets/saleque-icons/CheckSquare";
import ActivityIcon from "@/public/assets/saleque-icons/Activity";
import InfoIcon from "@/public/assets/saleque-icons/Info";
import CircleIcon from "@/public/assets/saleque-icons/Circle";
import { UserAvatar } from "@/components/shared/UserAvatar";
import type { Activity } from "../types";
import type { ActivityUIType } from "../types";
import { editActivity, deleteActivity } from "@/lib/activity/api";
import { toast } from "sonner";

// --- Icon + Color helpers (T9) ---

interface IconConfig {
  icon: React.ReactNode;
  bg: string;
}

function getIconConfig(type: ActivityUIType | string): IconConfig {
  // Normalize: some types are capitalized ("Email","Call","Meeting","Form"),
  // others are lowercase ("notes","task_completed","status_change","webinar","system","unknown").
  // Switch on the raw value to match ActivityUIType exactly without losing case info.
  switch (type) {
    case "notes":
      return {
        icon: <NotesIcon width={20} height={20} color="currentColor" />,
        bg: "bg-green-600/10 text-green-600 border-green-600/20",
      };
    case "Email":
      return {
        icon: <Email width={20} height={20} color="currentColor" />,
        bg: "bg-blue-600/10 text-blue-600 border-blue-600/20",
      };
    case "Call":
      return {
        icon: <CallIcon width={20} height={20} color="currentColor" />,
        bg: "bg-emerald-600/10 text-emerald-600 border-emerald-600/20",
      };
    case "Meeting":
      return {
        icon: <MeetingIcon width={20} height={20} color="currentColor" />,
        bg: "bg-violet-600/10 text-violet-600 border-violet-600/20",
      };
    case "task_completed":
      return {
        icon: <CheckSquareIcon width={20} height={20} color="currentColor" />,
        bg: "bg-teal-600/10 text-teal-600 border-teal-600/20",
      };
    case "status_change":
      return {
        icon: <ActivityIcon width={20} height={20} color="currentColor" />,
        bg: "bg-orange-500/10 text-orange-500 border-orange-500/20",
      };
    case "Form":
      return {
        icon: <FileText width={20} height={20} color="currentColor" />,
        bg: "bg-amber-500/10 text-amber-500 border-amber-500/20",
      };
    case "webinar":
      return {
        icon: <LeadChart width={20} height={20} color="currentColor" />,
        bg: "bg-purple-600/10 text-purple-600 border-purple-600/20",
      };
    case "system":
      return {
        icon: <InfoIcon width={20} height={20} color="currentColor" />,
        bg: "bg-slate-500/10 text-slate-500 border-slate-500/20",
      };
    case "unknown":
    default:
      return {
        icon: <CircleIcon width={20} height={20} color="currentColor" />,
        bg: "bg-muted text-muted-foreground border-border/30",
      };
  }
}

export interface ActivityItemProps {
  item: Activity;
  isLast: boolean;
  tabIndex?: number;
  onDeleted?: (id: string) => void;
  onEdited?: (id: string) => void;
}

const ActivityItemInner = ({
  item,
  isLast,
  tabIndex = -1,
  onDeleted,
  onEdited,
}: ActivityItemProps) => {
  const { icon, bg } = getIconConfig(item.type);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(item.description ?? "");
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  const handleEditSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await editActivity(item.id, { body: editValue });
      toast.success("Note updated.");
      setIsEditing(false);
      onEdited?.(item.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update note.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditCancel = () => {
    setEditValue(item.description ?? "");
    setIsEditing(false);
  };

  const handleDeleteRequest = () => {
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      // Auto-reset after 3 s if user doesn't confirm
      setTimeout(() => setDeleteConfirm(false), 3000);
      return;
    }
    void handleDeleteConfirm();
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteActivity(item.id);
      toast.success("Activity deleted.");
      onDeleted?.(item.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete activity.");
      setDeleteConfirm(false);
    }
  };

  return (
    <div
      ref={rowRef}
      role="listitem"
      tabIndex={tabIndex}
      className="relative flex items-start gap-6 group outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded-xl"
    >
      {/* Connector Line */}
      {!isLast && (
        <div className="absolute left-6 top-[52px] bottom-[-40px] w-px bg-white/10 group-hover:bg-blue-500/30 transition-colors" />
      )}

      {/* Kind Icon */}
      <div
        className={`p-3 rounded-xl border z-10 transition-transform group-hover:scale-110 shadow-lg shrink-0 ${bg}`}
        aria-hidden="true"
      >
        {icon}
      </div>

      <div className="flex flex-col gap-1.5 pt-1 flex-1 min-w-0">
        {/* Title row + actor + timestamp */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-base font-bold text-foreground dark:text-white capitalize tracking-tight truncate">
            {item.title}
          </span>
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest whitespace-nowrap">
            • {item.date}
            {item.time ? `, ${item.time}` : ""}
          </span>
        </div>

        {/* Actor row */}
        {item.actor ? (
          <div className="flex items-center gap-2">
            <UserAvatar
              src={item.actor.avatarUrl ?? null}
              name={item.actor.name}
              size="sm"
              shape="circle"
              alt={item.actor.name}
            />
            <span className="text-xs font-medium text-muted-foreground">
              {item.actor.name}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {/* System / inbound actor badge */}
            <div
              className="size-8 rounded-full flex items-center justify-center bg-slate-200 dark:bg-white/10 shrink-0"
              aria-label="System"
            >
              <InfoIcon width={14} height={14} color="currentColor" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">System</span>
          </div>
        )}

        {/* Description or inline edit */}
        {isEditing ? (
          <div className="flex flex-col gap-2 mt-1">
            <textarea
              className="w-full rounded-lg border border-border/50 dark:border-white/10 bg-muted dark:bg-white/5 text-sm text-foreground dark:text-white p-2 resize-none min-h-[80px] focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              disabled={saving}
              aria-label="Edit note body"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleEditSave}
                disabled={saving}
                aria-label="Save note edit"
                className="px-4 h-8 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white transition-all active:scale-95 disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save"}
              </button>
              <button
                type="button"
                onClick={handleEditCancel}
                disabled={saving}
                aria-label="Cancel note edit"
                className="px-4 h-8 rounded-lg border border-border/50 dark:border-white/10 text-xs font-bold text-muted-foreground hover:text-foreground dark:hover:text-white transition-all active:scale-95"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm font-medium text-muted-foreground group-hover:text-foreground dark:group-hover:text-white/80 transition-colors leading-relaxed">
            {item.description}
          </p>
        )}

        {/* Edit / Delete affordances — notes only, on hover (T11) */}
        {item.editable && !isEditing && (
          <div className="flex items-center gap-3 mt-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => {
                setEditValue(item.description ?? "");
                setIsEditing(true);
              }}
              aria-label={`Edit note: ${item.title}`}
              className="text-xs font-semibold text-blue-500 hover:text-blue-400 hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={handleDeleteRequest}
              aria-label={deleteConfirm ? `Confirm delete: ${item.title}` : `Delete note: ${item.title}`}
              className={`text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded ${
                deleteConfirm
                  ? "text-red-500 hover:text-red-400"
                  : "text-muted-foreground hover:text-red-500"
              }`}
            >
              {deleteConfirm ? "Confirm delete?" : "Delete"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const ActivityItem = React.memo(ActivityItemInner);
export default ActivityItem;
