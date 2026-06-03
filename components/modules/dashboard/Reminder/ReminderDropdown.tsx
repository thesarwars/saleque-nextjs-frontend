"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Plus } from "lucide-react";
import { mockReminders } from "./mockData";
import { ReminderList } from "./ReminderList";

interface ReminderDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReminderDropdown = ({ isOpen, onClose }: ReminderDropdownProps) => {
  const [activeTab, setActiveTab] = useState<"todo" | "done">("todo");
  const [reminders, setReminders] = useState(mockReminders);

  if (!isOpen) return null;

  const filteredReminders = reminders.filter((r) => r.status === activeTab);

  const handleToggleStatus = (id: string, currentStatus: "todo" | "done") => {
    setReminders((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: currentStatus === "todo" ? "done" : "todo" } : r
      )
    );
  };

  return (
    <>
      {/* Backdrop for closing */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      <div className="absolute right-0 top-full mt-2 w-[400px] bg-white dark:bg-[#040404] border border-border/80 dark:border-white/5 rounded-xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 pb-2">
          <span className="font-bold text-base text-foreground dark:text-white">
            Reminder
          </span>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground dark:hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border/60 dark:border-white/5 px-2">
          <button
            onClick={() => setActiveTab("todo")}
            className={`px-4 py-2.5 text-xs font-bold transition-all relative border-b-2 ${
              activeTab === "todo"
                ? "border-[#576BFF] text-[#576BFF]"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            To Do
          </button>
          <button
            onClick={() => setActiveTab("done")}
            className={`px-4 py-2.5 text-xs font-bold transition-all relative border-b-2 ${
              activeTab === "done"
                ? "border-[#576BFF] text-[#576BFF]"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Done
          </button>
        </div>

        {/* Scrollable List Container */}
        <div className="max-h-[350px] overflow-y-auto scrollbar-thin">
          <ReminderList
            reminders={filteredReminders}
            maxItems={5}
            onToggleStatus={handleToggleStatus}
          />
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border/60 dark:border-white/5 bg-muted/20 dark:bg-white/[0.01] flex items-center justify-between">
          <Link
            href="/reminder"
            onClick={onClose}
            className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors px-2"
          >
            View All
          </Link>
          <button className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#576BFF] hover:bg-[#576BFF]/90 transition-colors text-white text-xs font-bold shadow-md shadow-[#576BFF]/20">
            <Plus className="w-3.5 h-3.5" />
            Create New Reminder
          </button>
        </div>
      </div>
    </>
  );
};
