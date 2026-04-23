"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Task } from "../TasksDemoData";
import { addTimeStrings } from "@/lib/TimeUtils";

// Icons
import Edit from "@/public/assets/saleque-icons/Edit";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import Tracker from "@/public/assets/saleque-icons/Tracker"; // Use Tracker icon
import PlayCircle from "@/public/assets/saleque-icons/PlayCircle";
import StopCircle from "@/public/assets/saleque-icons/StopCircle";
import Duplicate from "@/public/assets/saleque-icons/Copy";
import Archive from "@/public/assets/saleque-icons/Archive";
import Delete from "@/public/assets/saleque-icons/Delete";

interface TaskDetailsHeaderProps {
  task: Task;
  totalSeconds: number;
  isRunning: boolean;
  toggleTimer: () => void;
  formatTime: (seconds: number) => string;
}

const TaskDetailsHeader = ({
  task,
  totalSeconds,
  isRunning,
  toggleTimer,
  formatTime,
}: TaskDetailsHeaderProps) => {
  const [showOptions, setShowOptions] = useState(false);
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);

  // --- Handlers ---
  const handleTimerButtonClick = () => {
    if (isRunning) {
      setShowTimeDropdown(!showTimeDropdown);
    } else {
      toggleTimer();
    }
  };

  const handleStopTimerClick = (e: React.MouseEvent) => {
    if (isRunning) {
      e.stopPropagation();
      toggleTimer();
      setShowTimeDropdown(false);
    }
  };

  const handleTimeDropdownBackdropClick = () => {
    setShowTimeDropdown(false);
  };

  const handleOptionsToggleClick = () => {
    setShowOptions(!showOptions);
  };

  const handleOptionsBackdropClick = () => {
    setShowOptions(false);
  };

  const handleMenuItemClick = (onClick: () => void) => {
    onClick();
    setShowOptions(false);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High": return "bg-red-500/10 text-red-500";
      case "Medium": return "bg-amber-500/10 text-amber-500";
      case "Low": return "bg-emerald-500/10 text-emerald-500";
      default: return "bg-muted/10 text-muted-foreground";
    }
  };

  const menuItems = [
    { label: "Duplicate Task", icon: <Duplicate width={16} height={16} color="currentColor" />, onClick: () => console.log("Duplicate") },
    { label: "Archive Task", icon: <Archive width={16} height={16} color="currentColor" />, onClick: () => console.log("Archive") },
    { label: "Delete Task", icon: <Delete width={16} height={16} color="currentColor" />, onClick: () => console.log("Delete") },
  ];

  const currentTimeStr = formatTime(totalSeconds);
  const totalSpendStr = addTimeStrings(task.spentTime || "00:00:00", currentTimeStr);

  return (
    <div className="border-b border-border/50 dark:border-white/10 px-8 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-white dark:bg-[#000000]">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-14 flex-1">
        {/* Column 1: Main Info */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-foreground dark:text-white tracking-tight leading-none">
              {task.name}
            </h1>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-500">
                On working
              </span>
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded", getPriorityColor(task.priority))}>
                {task.priority}
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-y-1 gap-x-2 text-xs font-medium text-muted-foreground">
            <span>Created by elegantittd</span>
            <span className="opacity-30">•</span>
            <span>Created: {task.createdAt}</span>
            <span className="opacity-30">•</span>
            <span>End: {task.dueDate}</span>
          </div>
        </div>

        {/* Vertical Divider */}
        <div className="hidden md:block w-px h-10 bg-border/50 dark:bg-white/10" />

        {/* Column 2: Date Display */}
        <div className="flex flex-col">
          <div className="text-xl font-bold text-foreground dark:text-white tracking-tight leading-none mb-1">
            {task.dueDate}
          </div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
            LAST UPDATE
          </div>
        </div>
      </div>

      {/* Column 3: Actions */}
      <div className="flex items-center gap-3 relative">
        <div className="relative">
          <button
            onClick={handleTimerButtonClick}
            style={{ backgroundColor: "#f8a982" }}
            className={cn(
              "flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold transition-all active:scale-95 group shadow-sm",
              "text-black border-none outline-none"
            )}
          >
            <Tracker width={16} height={16} color="black" />
            <span className="min-w-[70px] text-left">
              {isRunning ? currentTimeStr : "Start Timer"}
            </span>
            <div 
              className="flex items-center justify-center cursor-pointer"
              onClick={handleStopTimerClick}
            >
              {isRunning ? (
                <StopCircle width={20} height={20} color="black" />
              ) : (
                <PlayCircle width={20} height={20} color="black" />
              )}
            </div>
          </button>

          {/* Track Time Dropdown */}
          {showTimeDropdown && isRunning && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={handleTimeDropdownBackdropClick} 
              />
              <div className="absolute right-0 mt-3 w-64 bg-white dark:bg-[#111111] border border-border/50 dark:border-white/10 rounded-xl shadow-2xl z-50 p-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex flex-col gap-1">
                  {[
                    { label: "Track Time", value: currentTimeStr, icon: <Tracker width={14} height={14} color="currentColor" /> },
                    { label: "Estimated Time", value: task.estimateTime || "00:00:00" },
                    { label: "Total spend time", value: totalSpendStr },
                  ].map((item, idx) => (
                    <div 
                      key={idx}
                      className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-muted dark:hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        {item.icon && <span className="text-muted-foreground">{item.icon}</span>}
                        <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{item.label}</span>
                      </div>
                      <span className="text-sm font-bold text-foreground dark:text-white tabular-nums">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <button className="p-2.5 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-white/5 border border-border/50 dark:border-white/20 rounded-lg transition-colors">
          <Edit width={18} height={18} color="currentColor" />
        </button>

        <div className="relative">
          <button 
            onClick={handleOptionsToggleClick}
            className="p-2.5 text-muted-foreground hover:text-foreground dark:hover:text-white hover:bg-white/5 border border-border/50 dark:border-white/20 rounded-lg transition-colors"
          >
            <DotsThreeVertical width={18} height={18} color="currentColor" />
          </button>

          {showOptions && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={handleOptionsBackdropClick} 
              />
              <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#111111] border border-border/50 dark:border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
                {menuItems.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleMenuItemClick(item.onClick)}
                    className="flex items-center gap-3 w-full px-4 py-3 text-xs font-bold text-foreground dark:text-white hover:bg-muted dark:hover:bg-white/5 transition-colors border-b last:border-0 border-border/50 dark:border-white/5"
                  >
                    <span className="text-muted-foreground">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsHeader;
