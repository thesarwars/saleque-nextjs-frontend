"use client";

import React, { memo } from "react";
import Image from "next/image";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import ClockNew from "@/public/assets/saleque-icons/ClockNew";
import Tracker from "@/public/assets/saleque-icons/Tracker";
import { Task } from "./TasksDemoData";
import { cn } from "@/lib/utils";

interface TasksCardContentProps {
  task: Task;
}

const getChipStyles = (chip: string): string => {
  switch (chip.toLowerCase()) {
    case "high":
      return "text-rose-500 bg-rose-500/10";
    case "task":
      return "text-blue-500 bg-blue-500/10";
    case "on working":
      return "text-[#3B82F6] bg-[#3B82F6]/10";
    case "low":
      return "text-emerald-500 bg-emerald-500/10";
    default:
      return "text-muted-foreground bg-muted/10";
  }
};

const TasksCardContentComponent = ({ task }: TasksCardContentProps) => {
  return (
    <div className="p-4 flex flex-col gap-4 bg-white dark:bg-[#1d1d1d] border border-border/50 dark:border-white/5 rounded-xl hover:shadow-lg hover:shadow-black/5 transition-all duration-300 group">
      {/* Header Section */}
      <div className="flex justify-between items-start gap-2">
        <div className="space-y-1 overflow-hidden">
          <h4 className="text-base font-bold text-gray-900 dark:text-white truncate group-hover:text-blue-500 transition-colors">
            {task.name}
          </h4>
          <p className="text-[14px] text-gray-500 dark:text-[#9e9e9b] font-medium truncate">
            {task.description}
          </p>
        </div>
        <button className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors p-1 shrink-0">
          <DotsThreeVertical width={20} height={20} color="currentColor" />
        </button>
      </div>

       {/* 2. Horizontal Divider */}
      <div className="border-b border-gray-200/60 dark:border-white/5 -mx-4" />

      {/* Chips Section */}
      <div className="flex flex-wrap gap-2">
        {task.chips.map((chip, idx) => (
          <span
            key={idx}
            className={cn(
              "text-[10px] font-bold px-2 py-1 rounded-md tracking-wider capitalize",
              getChipStyles(chip)
            )}
          >
            {chip}
          </span>
        ))}
      </div>

      {/* Assignee Section */}
      <div className="flex items-center gap-2">
        <div className="relative w-6 h-6 rounded-full overflow-hidden border border-border/50 dark:border-white/10 shrink-0">
          <Image
            src={task.assignee.image || "/assets/avatar.jpeg"}
            alt={task.assignee.name}
            fill
            className="object-cover"
          />
        </div>
        <span className="text-sm font-medium text-gray-700 dark:text-[#9e9e9b]">
          {task.assignee.name}
        </span>
      </div>

      {/* Time Metrics */}
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <ClockNew width={18} height={18} color="currentColor" />
          <span className="text-sm font-medium">{task.estimateTime}</span>
        </div>

        <div className="flex items-center gap-3 text-gray-500 dark:text-[#9e9e9b]">
          <Tracker width={18} height={18} color="currentColor" />
          <span className="text-sm font-medium">{task.spentTime}</span>
        </div>
      </div>

      {/* Footer Section */}
      <div className="text-[14px] text-gray-400 dark:text-[#9e9e9b] font-medium pt-1">
        Due Date : {task.dueDate}
      </div>
    </div>
  );
};

export const TasksCardContent = memo(
  TasksCardContentComponent,
  (prev, next) => prev.task.id === next.task.id
);
