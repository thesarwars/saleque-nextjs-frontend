"use client";

import React from "react";
import type { Notification } from "@/lib/notification/types";
import { NotificationItem } from "./NotificationItem";

interface NotificationListProps {
  notifications: Notification[];
  onItemClick?: (id: string) => void;
  maxItems?: number;
}

export const NotificationList = ({
  notifications,
  onItemClick,
  maxItems,
}: NotificationListProps) => {
  const displayedNotifications = maxItems
    ? notifications.slice(0, maxItems)
    : notifications;

  if (displayedNotifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p className="text-sm text-muted-foreground">No notifications yet.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {displayedNotifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onItemClick={onItemClick}
        />
      ))}
    </div>
  );
};
