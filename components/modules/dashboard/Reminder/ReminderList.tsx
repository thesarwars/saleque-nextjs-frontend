"use client";

import React from "react";
import { Reminder } from "./mockData";
import { ReminderItem } from "./ReminderItem";

interface ReminderListProps {
  reminders: Reminder[];
  onToggleStatus?: (id: string, currentStatus: "todo" | "done") => void;
  maxItems?: number;
}

export const ReminderList = ({
  reminders,
  onToggleStatus,
  maxItems,
}: ReminderListProps) => {
  const displayedReminders = maxItems ? reminders.slice(0, maxItems) : reminders;

  if (displayedReminders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p className="text-sm text-muted-foreground">No reminders found.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {displayedReminders.map((reminder) => (
        <ReminderItem
          key={reminder.id}
          reminder={reminder}
          onToggleStatus={onToggleStatus}
        />
      ))}
    </div>
  );
};
