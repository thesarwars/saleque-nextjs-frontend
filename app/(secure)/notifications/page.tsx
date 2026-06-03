"use client";

import React, { useState } from "react";
import { Bell, Check } from "lucide-react";
import { mockNotifications as initialNotifications, Notification } from "@/components/modules/dashboard/Notifications/mockData";
import { NotificationList } from "@/components/modules/dashboard/Notifications/NotificationList";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "unread") return n.isUnread;
    return true;
  });

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
  };

  const handleItemClick = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isUnread: false } : n))
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] px-6 py-10 bg-[#f9fafb] dark:bg-transparent transition-colors duration-300">
      <div className="w-full mx-auto flex flex-col h-full gap-6 min-h-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-[#FF5E15]">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
              <p className="text-sm text-muted-foreground">
                Manage your workspace notifications and updates
              </p>
            </div>
          </div>

          <button
            onClick={markAllAsRead}
            disabled={!notifications.some((n) => n.isUnread)}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-[#0c0c0c] border border-border/80 dark:border-white/5 hover:bg-muted dark:hover:bg-[#111111] transition-all disabled:opacity-50 text-foreground dark:text-white"
          >
            <Check className="w-3.5 h-3.5" />
            Mark all as read
          </button>
        </div>

        {/* Filters & Content Area */}
        <div className="flex flex-col flex-1 min-h-0 bg-white dark:bg-[#10100f] border border-border/80 dark:border-white/5 rounded-xl shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border/60 dark:border-white/5 bg-muted/10 dark:bg-white/[0.01] px-4 shrink-0">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-3 text-xs font-bold transition-all relative border-b-2 ${
                filter === "all"
                  ? "border-[#576BFF] text-[#576BFF]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              All Notifications ({notifications.length})
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={`px-4 py-3 text-xs font-bold transition-all relative border-b-2 ${
                filter === "unread"
                  ? "border-[#576BFF] text-[#576BFF]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Unread ({notifications.filter((n) => n.isUnread).length})
            </button>
          </div>

          {/* List Wrapper */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            <NotificationList
              notifications={filteredNotifications}
              onItemClick={handleItemClick}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
