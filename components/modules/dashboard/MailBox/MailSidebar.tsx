"use client";

import React from "react";
import {
  Inbox,
  Send,
  PenLine,
  Clock,
  AlertCircle,
  Trash2,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MailSidebarProps {
  currentFolder: string;
  onFolderChange: (folder: "inbox" | "sent" | "drafts" | "scheduled" | "important" | "bin") => void;
  onComposeClick: () => void;
  unreadCounts: Record<string, number>;
}

const SIDEBAR_ITEMS: {
  id: "inbox" | "sent" | "drafts" | "scheduled" | "important" | "bin";
  label: string;
  icon: React.ElementType;
}[] = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "sent", label: "Sent", icon: Send },
  { id: "drafts", label: "Drafts", icon: PenLine },
  { id: "scheduled", label: "Scheduled", icon: Clock },
  { id: "important", label: "Important", icon: AlertCircle },
  { id: "bin", label: "Bin", icon: Trash2 },
];

export const MailSidebar = ({
  currentFolder,
  onFolderChange,
  onComposeClick,
  unreadCounts,
}: MailSidebarProps) => {
  return (
    <div className="w-full md:w-60 shrink-0 flex flex-col gap-4 p-4 md:border-r border-border/60 dark:border-border/40 bg-white dark:bg-[#111111] transition-colors duration-200 h-full overflow-y-auto scrollbar-thin">
      {/* Compose Button */}
      <button
        onClick={onComposeClick}
        className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer active:scale-[0.98]"
      >
        <Plus size={18} />
        <span>Compose</span>
      </button>

      {/* Navigation Folder List */}
      <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 scrollbar-none">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentFolder === item.id;
          const count = unreadCounts[item.id] || 0;

          return (
            <button
              key={item.id}
              onClick={() => onFolderChange(item.id)}
              className={cn(
                "flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap md:w-full",
                isActive
                  ? "bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 font-semibold"
                  : "text-muted-foreground hover:bg-muted/50 dark:hover:bg-muted/20 hover:text-foreground"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon size={18} className={isActive ? "text-blue-600 dark:text-blue-400" : "text-muted-foreground"} />
                <span>{item.label}</span>
              </div>
              {count > 0 && (
                <span
                  className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-bold leading-none",
                    isActive
                      ? "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400"
                      : "bg-muted dark:bg-white/10 text-muted-foreground"
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
export default MailSidebar;
