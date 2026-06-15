"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import type { Task } from "@/lib/task/types";
import { formatSeconds } from "../TasksTableRow";

import { CheckCircle2 } from "lucide-react";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import Tracker from "@/public/assets/saleque-icons/Tracker";
import PlayCircle from "@/public/assets/saleque-icons/PlayCircle";
import StopCircle from "@/public/assets/saleque-icons/StopCircle";

interface TaskDetailsHeaderProps {
  task: Task;
  displaySeconds: number;
  isRunning: boolean;
  toggleTimer: () => void;
  formatTime: (seconds: number | null) => string;
  onComplete: () => void;
  isCompleted: boolean;
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "High": return "bg-red-500/10 text-red-500";
    case "Medium": return "bg-amber-500/10 text-amber-500";
    case "Low": return "bg-emerald-500/10 text-emerald-500";
    default: return "bg-muted/10 text-muted-foreground";
  }
};

const TaskDetailsHeader = ({
  task,
  displaySeconds,
  isRunning,
  toggleTimer,
  formatTime,
  onComplete,
  isCompleted,
}: TaskDetailsHeaderProps) => {
  const [showOptions, setShowOptions] = useState(false);

  return (
    <div className="border-b border-border/50 dark:border-white/10 px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-white dark:bg-[#000000]">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-14 flex-1">
        <div className="space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-foreground dark:text-white tracking-tight leading-none">
              {task.name}
            </h1>
            <div className="flex items-center gap-2">
              {isCompleted && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500">
                  Completed
                </span>
              )}
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded", getPriorityColor(task.priority))}>
                {task.priority}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-y-1 gap-x-2 text-xs font-medium text-muted-foreground">
            <span>Spent: {formatSeconds(task.spentSeconds)}</span>
            <span className="opacity-30">•</span>
            <span>Estimate: {formatSeconds(task.estimateSeconds)}</span>
            <span className="opacity-30">•</span>
            <span>Due: {task.dueDisplay || "—"}</span>
          </div>
        </div>

        <div className="hidden md:block w-px h-10 bg-border/50 dark:bg-white/10" />

        <div className="flex flex-col">
          <div className="text-xl font-bold text-foreground dark:text-white tracking-tight leading-none mb-1 tabular-nums">
            {formatTime(displaySeconds)}
          </div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
            {isRunning ? "TIMER RUNNING" : "TOTAL SPENT"}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 relative">
        {/* Timer toggle */}
        <button
          onClick={toggleTimer}
          style={{ backgroundColor: "#f8a982" }}
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all active:scale-95 shadow-sm text-black border-none outline-none"
        >
          <Tracker width={16} height={16} color="black" />
          <span className="min-w-[70px] text-left tabular-nums">
            {isRunning ? formatTime(displaySeconds) : "Start Timer"}
          </span>
          {isRunning ? (
            <StopCircle width={20} height={20} color="black" />
          ) : (
            <PlayCircle width={20} height={20} color="black" />
          )}
        </button>

        {/* Complete */}
        {!isCompleted && (
          <button
            onClick={onComplete}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20 transition-all active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4" />
            Complete
          </button>
        )}

        <div className="relative">
          <button
            onClick={() => setShowOptions((s) => !s)}
            className="p-2.5 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-white/5 border border-border/50 dark:border-white/20 rounded-lg transition-colors"
            aria-label="Task options"
          >
            <DotsThreeVertical width={18} height={18} color="currentColor" />
          </button>
          {showOptions && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowOptions(false)} />
              <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#111111] border border-border/50 dark:border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden p-3 text-xs text-muted-foreground">
                More actions coming soon.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsHeader;
