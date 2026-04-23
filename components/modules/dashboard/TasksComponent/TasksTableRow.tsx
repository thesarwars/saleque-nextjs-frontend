"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Task } from "./TasksDemoData";
import { tdBase } from "@/components/shared/CommonPageComponent/TableComponent";
import { cn } from "@/lib/utils";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import Edit from "@/public/assets/saleque-icons/Edit";
import Copy from "@/public/assets/saleque-icons/Copy";
import Tracker from "@/public/assets/saleque-icons/Tracker";

interface TasksTableRowProps {
  item: Task;
  onAddComment?: (task: Task) => void;
}

const getStatusColor = (statusName: string) => {
  switch (statusName.toLowerCase()) {
    case "high": return "text-rose-500 bg-rose-500/10";
    case "low": return "text-emerald-500 bg-emerald-500/10";
    case "on working": return "text-blue-500 bg-blue-500/10";
    case "to do": return "text-muted-foreground bg-muted/10";
    case "in progress": return "text-sky-500 bg-sky-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const getPriorityColor = (priority: Task["priority"]) => {
  switch (priority) {
    case "High": return "text-[#FF5E15] bg-[#FF5E15]/10";
    case "Medium": return "text-blue-500 bg-blue-500/10";
    case "Low": return "text-emerald-500 bg-emerald-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
};

const TasksTableRowInner = ({ item }: TasksTableRowProps) => {
  return (
    <tr className="hover:bg-muted/5 dark:hover:bg-white/2 transition-colors group">
      {/* Task Name & Description */}
      <td className={cn(tdBase)}>
        <div className="flex flex-col gap-1 min-w-[200px]">
          <Link
            href={`/task/${item.id}`}
            className="text-sm font-bold text-foreground dark:text-white hover:text-blue-500 transition-colors cursor-pointer"
          >
            {item.name}
          </Link>
          <div className="text-[10px] text-muted-foreground font-medium line-clamp-1">
            {item.description}
          </div>
          <div className="flex gap-1 mt-1">
            {item.chips.map((chip, idx) => (
              <span key={idx} className="text-[9px] px-1.5 py-0.5 rounded bg-muted/50 dark:bg-white/5 text-muted-foreground border border-border/50 dark:border-white/5">
                {chip}
              </span>
            ))}
          </div>
        </div>
      </td>

      {/* Assigned To */}
      <td className={cn(tdBase)}>
        <div className="flex items-center gap-2">
          <div className="relative w-7 h-7 rounded-full overflow-hidden border border-border/50 dark:border-white/10 shrink-0">
            <Image
              src={item.assignee.image || "/assets/avatar.jpeg"}
              alt={item.assignee.name}
              fill
              className="object-cover"
            />
          </div>
          <span className="text-sm font-semibold text-foreground dark:text-white">
            {item.assignee.name}
          </span>
        </div>
      </td>

      {/* Created at */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-medium text-muted-foreground dark:text-white">
          {item.createdAt}
        </span>
      </td>

      {/* Due Date */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-medium text-muted-foreground dark:text-white">
          {item.dueDate}
        </span>
      </td>

      {/* Estimation Time */}
      <td className={cn(tdBase, "text-center")}>
        <span className="text-sm font-medium text-muted-foreground dark:text-white">
          {item.estimateTime}
        </span>
      </td>

      {/* Spent */}
      <td className={cn(tdBase, "text-center")}>
        <div className="flex items-center justify-center gap-2 text-muted-foreground dark:text-white">
          <Tracker width={14} height={14} color="currentColor" />
          <span className="text-sm font-medium">
            {item.spentTime}
          </span>
        </div>
      </td>

      {/* Status */}
      <td className={cn(tdBase, "text-center")}>
        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded inline-block", getStatusColor(item.status.name))}>
          {item.status.name}
        </span>
      </td>

      {/* Priority */}
      <td className={cn(tdBase, "text-center")}>
        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded inline-block", getPriorityColor(item.priority))}>
          {item.priority}
        </span>
      </td>

      {/* Actions */}
      <td className={cn(tdBase, "text-center")}>
        <div className="flex items-center justify-center gap-1.5">
          <button className="p-1.5 text-muted-foreground dark:text-white hover:text-blue-500 dark:hover:text-blue-400 hover:bg-blue-500/10 rounded-md transition-all">
            <Edit width={16} height={16} color="currentColor" />
          </button>
          <button className="p-1.5 text-muted-foreground dark:text-white hover:text-emerald-500 dark:hover:text-emerald-400 hover:bg-emerald-500/10 rounded-md transition-all">
            <Copy width={16} height={16} color="currentColor" />
          </button>
          <button className="p-1.5 text-foreground/50 dark:text-white/60 hover:text-foreground dark:hover:text-white hover:bg-muted dark:hover:bg-white/10 rounded-md transition-all">
            <DotsThreeVertical width={16} height={16} color="currentColor" />
          </button>
        </div>
      </td>
    </tr>
  );
};

export const TasksTableRow = React.memo(TasksTableRowInner);
