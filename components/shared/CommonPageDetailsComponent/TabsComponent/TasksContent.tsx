/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import Plus from "@/public/assets/saleque-icons/Plus";

interface TasksContentProps {
  tasks: any[]; // Replace with real Task type when available
}

const TasksContentInner = ({ tasks }: TasksContentProps) => {
  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight">
          Tasks
        </h2>
        <button className="flex items-center gap-2 text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors p-1.5 rounded-lg hover:bg-blue-500/10 active:scale-95">
          <Plus width={15} height={15} color="currentColor" />
          Add Task
        </button>
      </div>

      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm divide-y divide-white/10 overflow-hidden flex-1 h-full min-h-[600px]">
        {tasks.length > 0 ? (
          <div className="p-8">
            {/* Real tasks list would go here */}
            Tasks list placeholder
          </div>
        ) : (
          <div className="py-20 text-center text-muted-foreground italic font-medium">
            No Task Available
          </div>
        )}
      </div>
    </div>
  );
};

export const TasksContent = React.memo(TasksContentInner);
export default TasksContent;
