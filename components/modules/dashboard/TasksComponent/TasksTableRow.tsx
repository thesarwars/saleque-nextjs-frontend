"use client";

import React from "react";
import Link from "next/link";
import type { Task } from "@/lib/task/types";
import type { PipelineStatus } from "@/lib/pipeline/types";
import { tdBase } from "@/components/shared/CommonPageComponent/TableComponent";
import { cn } from "@/lib/utils";
import Tracker from "@/public/assets/saleque-icons/Tracker";

interface TasksTableRowProps {
  item: Task;
  stages?: PipelineStatus[];
  onStageChange?: (taskId: string, stageId: string) => void;
}

/** Seconds → "HH:MM:SS" (or "—" when unset). */
export function formatSeconds(total: number | null): string {
  if (total === null || total === undefined) return "—";
  const s = Math.max(0, Math.floor(total));
  const hh = String(Math.floor(s / 3600)).padStart(2, "0");
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "High": return "text-[#FF5E15] bg-[#FF5E15]/10";
    case "Medium": return "text-blue-500 bg-blue-500/10";
    case "Low": return "text-emerald-500 bg-emerald-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const TasksTableRowInner = ({ item, stages = [], onStageChange }: TasksTableRowProps) => {
  return (
    <tr className="hover:bg-muted/5 dark:hover:bg-white/2 transition-colors group">
      {/* Task Name & tags */}
      <td className={cn(tdBase)}>
        <div className="flex flex-col gap-1 min-w-[200px]">
          <Link
            href={`/task/${item.id}`}
            className="text-sm font-bold text-foreground dark:text-white hover:text-blue-500 transition-colors cursor-pointer"
          >
            {item.name}
          </Link>
          {item.tags.length > 0 && (
            <div className="flex gap-1 mt-1">
              {item.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[9px] px-1.5 py-0.5 rounded bg-muted/50 dark:bg-white/5 text-muted-foreground border border-border/50 dark:border-white/5"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </td>

      {/* Assigned To */}
      <td className={cn(tdBase)}>
        <span className="text-sm font-semibold text-foreground dark:text-white">
          {item.assigneeUserId ? `${item.assigneeUserId.slice(0, 8)}…` : "Unassigned"}
        </span>
      </td>

      {/* Due Date */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-medium text-muted-foreground dark:text-white">
          {item.dueDisplay || "—"}
        </span>
      </td>

      {/* Estimation Time */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-medium text-muted-foreground dark:text-white">
          {formatSeconds(item.estimateSeconds)}
        </span>
      </td>

      {/* Spent */}
      <td className={cn(tdBase, "text-center")}>
        <div className="flex items-center justify-center gap-2 text-muted-foreground dark:text-white">
          <Tracker width={14} height={14} color="currentColor" />
          <span className="text-sm font-medium">{formatSeconds(item.spentSeconds)}</span>
        </div>
      </td>

      {/* Status (inline stage change) */}
      <td className={cn(tdBase, "text-center")}>
        <select
          value={item.stageId}
          onChange={(e) => onStageChange?.(item.id, e.target.value)}
          aria-label="Change task stage"
          disabled={stages.length === 0}
          className="text-[11px] font-bold px-2 py-1 rounded border border-border/50 dark:border-white/10 bg-white dark:bg-[#1c1c1b] text-foreground dark:text-white outline-none cursor-pointer disabled:opacity-60"
        >
          {/* Ensure current stage is selectable even if not in the loaded list */}
          {stages.length === 0 && <option value={item.stageId}>{item.stageId.slice(0, 6)}…</option>}
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </td>

      {/* Priority */}
      <td className={cn(tdBase, "text-center")}>
        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded inline-block", getPriorityColor(item.priority))}>
          {item.priority}
        </span>
      </td>

      {/* Last update */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-medium text-muted-foreground dark:text-white">
          {item.lastUpdate}
        </span>
      </td>
    </tr>
  );
};

export const TasksTableRow = React.memo(TasksTableRowInner);
