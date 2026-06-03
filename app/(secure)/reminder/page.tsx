"use client";

import React, { useState } from "react";
import { AlarmClock, Plus } from "lucide-react";
import { mockReminders, Reminder } from "@/components/modules/dashboard/Reminder/mockData";
import { ReminderList } from "@/components/modules/dashboard/Reminder/ReminderList";

export default function ReminderPage() {
  const [reminders, setReminders] = useState<Reminder[]>(mockReminders);
  const [activeTab, setActiveTab] = useState<"todo" | "done">("todo");

  const filteredReminders = reminders.filter((r) => r.status === activeTab);

  const handleToggleStatus = (id: string, currentStatus: "todo" | "done") => {
    setReminders((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: currentStatus === "todo" ? "done" : "todo" } : r
      )
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] px-6 py-10 bg-[#f9fafb] dark:bg-transparent transition-colors duration-300">
      <div className="w-full mx-auto flex flex-col h-full gap-6 min-h-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-[#FF5E15]">
              <AlarmClock className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Reminders</h1>
              <p className="text-sm text-muted-foreground">
                Manage your tasks and upcoming events
              </p>
            </div>
          </div>

          <button className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg bg-[#576BFF] hover:bg-[#576BFF]/90 transition-all text-white shadow-md shadow-[#576BFF]/20">
            <Plus className="w-4 h-4" />
            Create New Reminder
          </button>
        </div>

        {/* Filters & Content Area */}
        <div className="flex flex-col flex-1 min-h-0 bg-white dark:bg-[#10100f] border border-border/80 dark:border-white/5 rounded-xl shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border/60 dark:border-white/5 bg-muted/10 dark:bg-white/[0.01] px-4 shrink-0">
            <button
              onClick={() => setActiveTab("todo")}
              className={`px-6 py-3.5 text-xs font-bold transition-all relative border-b-2 ${
                activeTab === "todo"
                  ? "border-[#576BFF] text-[#576BFF]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              To Do ({reminders.filter((r) => r.status === "todo").length})
            </button>
            <button
              onClick={() => setActiveTab("done")}
              className={`px-6 py-3.5 text-xs font-bold transition-all relative border-b-2 ${
                activeTab === "done"
                  ? "border-[#576BFF] text-[#576BFF]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Done ({reminders.filter((r) => r.status === "done").length})
            </button>
          </div>

          {/* List Wrapper */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            <ReminderList
              reminders={filteredReminders}
              onToggleStatus={handleToggleStatus}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
