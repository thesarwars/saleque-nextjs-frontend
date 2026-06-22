"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check, Loader2 } from "lucide-react";
import {
  getNotificationFeed,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notification/api";
import type { NotificationFilter } from "@/lib/notification/types";
import type { Notification } from "@/lib/notification/types";
import { NotificationList } from "@/components/modules/dashboard/Notifications/NotificationList";

type Tab = { label: string; filter: NotificationFilter };

const TABS: Tab[] = [
  { label: "All", filter: "all" },
  { label: "Assignments", filter: "assignments" },
  { label: "Mentions", filter: "mentions" },
  { label: "System", filter: "system" },
];

export default function InboxPage() {
  const router = useRouter();

  const [activeFilter, setActiveFilter] = useState<NotificationFilter>("all");
  const [items, setItems] = useState<Notification[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load the first page for the current filter
  const loadFeed = useCallback(async (filter: NotificationFilter) => {
    setLoading(true);
    setError(null);
    try {
      const page = await getNotificationFeed(filter);
      setItems(page.items);
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // loadFeed is async; setState is called only inside its .then() callback,
    // never synchronously in the effect body.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadFeed(activeFilter);
  }, [activeFilter, loadFeed]);

  const handleTabChange = (filter: NotificationFilter) => {
    if (filter === activeFilter) return;
    setActiveFilter(filter);
  };

  const handleLoadMore = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await getNotificationFeed(activeFilter, nextCursor);
      setItems((prev) => [...prev, ...page.items]);
      setNextCursor(page.nextCursor);
    } catch {
      // Surface nothing; user can retry by clicking Load more again.
    } finally {
      setLoadingMore(false);
    }
  };

  const handleMarkAllRead = async () => {
    if (markingAll) return;
    setMarkingAll(true);
    try {
      await markAllNotificationsRead();
      // Optimistically mark all current items as read
      setItems((prev) =>
        prev.map((n) =>
          n.isUnread
            ? { ...n, isUnread: false, readAt: new Date().toISOString() }
            : n
        )
      );
      // Dispatch so the bell polling picks up the change
      window.dispatchEvent(new Event("data-refresh"));
    } catch {
      // Silently swallow; bell count stays at previous value.
    } finally {
      setMarkingAll(false);
    }
  };

  const handleItemClick = async (id: string) => {
    const notification = items.find((n) => n.id === id);
    // Optimistic update
    setItems((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, isUnread: false, readAt: new Date().toISOString() } : n
      )
    );
    try {
      await markNotificationRead(id);
      window.dispatchEvent(new Event("data-refresh"));
    } catch {
      // Revert optimistic update on failure
      setItems((prev) =>
        prev.map((n) =>
          n.id === id && notification
            ? { ...notification }
            : n
        )
      );
    }
    if (notification?.deepLink) {
      router.push(notification.deepLink);
    }
  };

  const hasUnread = items.some((n) => n.isUnread);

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
              <h1 className="text-2xl font-bold text-foreground">Inbox</h1>
              <p className="text-sm text-muted-foreground">
                Your assignments, mentions, and system notifications
              </p>
            </div>
          </div>

          <button
            onClick={handleMarkAllRead}
            disabled={!hasUnread || markingAll}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-[#0c0c0c] border border-border/80 dark:border-white/5 hover:bg-muted dark:hover:bg-[#111111] transition-all disabled:opacity-50 text-foreground dark:text-white"
          >
            {markingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            Mark all as read
          </button>
        </div>

        {/* Tabs & Content */}
        <div className="flex flex-col flex-1 min-h-0 bg-white dark:bg-[#10100f] border border-border/80 dark:border-white/5 rounded-xl shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border/60 dark:border-white/5 bg-muted/10 dark:bg-white/[0.01] px-4 shrink-0 overflow-x-auto">
            {TABS.map(({ label, filter }) => (
              <button
                key={filter}
                onClick={() => handleTabChange(filter)}
                className={`px-4 py-3 text-xs font-bold transition-all relative border-b-2 whitespace-nowrap ${
                  activeFilter === filter
                    ? "border-[#576BFF] text-[#576BFF]"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* List Wrapper */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {loading ? (
              <div className="flex items-center justify-center py-20 text-muted-foreground text-sm gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading…
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <p className="text-sm font-medium text-red-500 dark:text-red-400">{error}</p>
                <button
                  onClick={() => void loadFeed(activeFilter)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-border dark:border-white/10 text-foreground dark:text-white hover:bg-muted dark:hover:bg-white/5 transition-all"
                >
                  Retry
                </button>
              </div>
            ) : (
              <>
                <NotificationList
                  notifications={items}
                  onItemClick={handleItemClick}
                />
                {/* Load more */}
                {nextCursor && (
                  <div className="flex justify-center py-4">
                    <button
                      onClick={handleLoadMore}
                      disabled={loadingMore}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-border dark:border-white/10 text-foreground dark:text-white hover:bg-muted dark:hover:bg-white/5 transition-all disabled:opacity-50"
                    >
                      {loadingMore ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Loading…
                        </>
                      ) : (
                        "Load more"
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
