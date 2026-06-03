"use client";

import React from "react";
import moment from "moment";
import { AlarmClock, Circle, CheckCircle2 } from "lucide-react";
import { Reminder } from "./mockData";

interface ReminderItemProps {
  reminder: Reminder;
  onToggleStatus?: (id: string, currentStatus: "todo" | "done") => void;
}

export const ReminderItem = ({ reminder, onToggleStatus }: ReminderItemProps) => {
  const calculateTimeAgo = (isoString: string) => {
    return moment(isoString).fromNow();
  };

  const formatTriggerAt = (isoString: string) => {
    return moment(isoString).format("DD/MM/YYYY [at] hh:mm A");
  };

  return (
    <div className="flex items-start gap-3 p-4 border-b border-border/40 hover:bg-muted/40 dark:hover:bg-[#1c1c1b]/60 transition-colors cursor-default relative">
      {/* Left side actions */}
      <div className="flex items-center gap-3 shrink-0 pt-0.5">
        <button
          type="button"
          onClick={() => onToggleStatus?.(reminder.id, reminder.status)}
          className="text-muted-foreground hover:text-primary transition-colors focus:outline-none"
        >
          {reminder.status === "done" ? (
            <CheckCircle2 className="w-5 h-5 text-[#576BFF]" />
          ) : (
            <Circle className="w-5 h-5" />
          )}
        </button>

        <div className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground bg-white dark:bg-[#0c0c0c] shadow-sm">
          <AlarmClock className="w-4 h-4" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4
            className={`font-semibold text-sm truncate ${
              reminder.status === "done"
                ? "text-muted-foreground line-through decoration-muted-foreground/50"
                : "text-foreground dark:text-white"
            }`}
          >
            {reminder.title}
          </h4>
          <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0 pt-0.5">
            {calculateTimeAgo(reminder.triggerAt)}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 whitespace-nowrap">
          {formatTriggerAt(reminder.triggerAt)}
        </p>
      </div>
    </div>
  );
};
