"use client";

import React, { memo } from "react";
import ClockNew from "@/public/assets/saleque-icons/ClockNew";
import Tracker from "@/public/assets/saleque-icons/Tracker";
import type { Task } from "@/lib/task/types";
import { formatSeconds } from "./TasksTableRow";
import { cn } from "@/lib/utils";
import TaskActionsDropdown from "./TaskDetails/TaskActionsDropdown";

interface TasksCardContentProps {
  task: Task;
}

const getPriorityChip = (priority: string): string => {
  switch (priority) {
    case "High":
      return "text-[#FF5E15] bg-[#FF5E15]/10";
    case "Medium":
      return "text-blue-500 bg-blue-500/10";
    case "Low":
      return "text-emerald-500 bg-emerald-500/10";
    default:
      return "text-muted-foreground bg-muted/10";
  }
};

const TasksCardContentComponent = ({ task }: TasksCardContentProps) => {
  return (
    <div className="p-4 flex flex-col gap-4 bg-white dark:bg-[#1d1d1d] border border-border/50 dark:border-white/5 rounded-xl hover:shadow-lg hover:shadow-black/5 transition-all duration-300 group">
      {/* Header */}
      <div className="flex justify-between items-start gap-2">
        <div className="space-y-1 overflow-hidden">
          <h4 className="text-base font-bold text-gray-900 dark:text-white truncate group-hover:text-blue-500 transition-colors">
            {task.name}
          </h4>
          {task.description && (
            <p className="text-[14px] text-gray-500 dark:text-[#9e9e9b] font-medium truncate">
              {task.description.replace(/<[^>]+>/g, " ").trim()}
            </p>
          )}
        </div>
        {/* Stop click/drag from reaching the wrapping Link + dnd-kit listeners. */}
        <div
          className="shrink-0"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <TaskActionsDropdown
            task={task}
            redirectOnDelete={false}
            triggerClassName="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors p-1 rounded-md"
            iconSize={20}
          />
        </div>
      </div>

      <div className="border-b border-gray-200/60 dark:border-white/5 -mx-4" />

      {/* Priority + tags */}
      <div className="flex flex-wrap gap-2">
        <span
          className={cn(
            "text-[10px] font-bold px-2 py-1 rounded-md tracking-wider",
            getPriorityChip(task.priority)
          )}
        >
          {task.priority}
        </span>
        {task.tags.map((tag, idx) => (
          <span
            key={idx}
            className="text-[10px] font-bold px-2 py-1 rounded-md tracking-wider capitalize text-muted-foreground bg-muted/10"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Assignee */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700 dark:text-[#9e9e9b]">
          {task.assigneeUserId ? `Assignee ${task.assigneeUserId.slice(0, 8)}…` : "Unassigned"}
        </span>
      </div>

      {/* Time metrics */}
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <ClockNew width={18} height={18} color="currentColor" />
          <span className="text-sm font-medium">Est {formatSeconds(task.estimateSeconds)}</span>
        </div>
        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <Tracker width={18} height={18} color="currentColor" />
          <span className="text-sm font-medium">Spent {formatSeconds(task.spentSeconds)}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="text-[14px] text-gray-400 dark:text-[#9e9e9b] font-medium pt-1">
        Due Date : {task.dueDisplay || "—"}
      </div>
    </div>
  );
};

export const TasksCardContent = memo(
  TasksCardContentComponent,
  (prev, next) => prev.task === next.task
);
