"use client";

import React from "react";
import { PageHeaderComponent } from "@/components/shared/CommonPageComponent/PageHeaderComponent";
import TasksList from "@/public/assets/saleque-icons/TasksList";
import DotsThreeVertical from "@/public/assets/saleque-icons/DotsThreeVertical";
import { AddTaskModal } from "@/components/modules/dashboard/TasksComponent/AddTaskModal/AddTaskModal";

export default function TasksLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full flex flex-col overflow-hidden bg-white dark:bg-[#040404] transition-colors duration-300">
      <div className="p-4 lg:p-6 pb-0 shrink-0">
        <PageHeaderComponent
          title="Tasks"
          icon={<TasksList className="w-6 h-6 text-foreground dark:text-white" />}
          actions={
            <>
              <AddTaskModal />
              <button className="p-2.5 bg-[#f9fafb] dark:bg-[#10100f] border border-border/50 dark:border-white/5 rounded-lg text-muted-foreground hover:text-foreground transition-all">
                <DotsThreeVertical width={20} height={20} color="currentColor" />
              </button>
            </>
          }
        />
      </div>

      <div className="flex-1 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
