"use client";

import React from "react";
import Image from "next/image";
import moment from "moment";
import { Notification } from "./mockData";

interface NotificationItemProps {
  notification: Notification;
  onItemClick?: (id: string) => void;
}

export const NotificationItem = ({ notification, onItemClick }: NotificationItemProps) => {
  const calculateTimeAgo = (isoString: string) => {
    return moment(isoString).fromNow();
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div
      onClick={() => onItemClick?.(notification.id)}
      className={`flex items-start gap-4 p-4 border-b border-border/40 hover:bg-muted/40 dark:hover:bg-[#1c1c1b]/60 transition-colors cursor-pointer relative ${
        notification.isUnread ? "bg-muted/10 dark:bg-white/[0.01]" : ""
      }`}
    >
      {/* Actor Avatar */}
      <div className="shrink-0">
        {notification.actor.avatar ? (
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-border/80">
            <Image
              src={notification.actor.avatar}
              alt={notification.actor.name}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FF5E15] to-[#F42AA4] flex items-center justify-center text-white font-bold text-sm shadow-sm">
            {getInitials(notification.actor.name)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pr-8">
        <h4 className="font-semibold text-sm text-foreground dark:text-white truncate">
          {notification.title}
        </h4>
        <p className="text-xs text-muted-foreground mt-0.5 break-words line-clamp-2">
          {notification.preview}
        </p>
      </div>

      {/* Time and Unread dot status */}
      <div className="absolute right-4 top-4 flex flex-col items-end gap-1.5">
        <span className="text-[10px] text-muted-foreground whitespace-nowrap">
          {calculateTimeAgo(notification.createdAt)}
        </span>
        {notification.isUnread && (
          <span className="w-2.5 h-2.5 rounded-full bg-[#576BFF] ring-2 ring-white dark:ring-[#040404]" />
        )}
      </div>
    </div>
  );
};
