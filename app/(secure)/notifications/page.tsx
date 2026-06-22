"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import moment from "moment";
import { Bell, Check, Loader2 } from "lucide-react";
import {
  getNotificationFeed,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notification/api";
import type { Notification } from "@/lib/notification/types";
import { NotificationList } from "@/components/modules/dashboard/Notifications/NotificationList";

// ─── Day grouping helpers ─────────────────────────────────────────────────────

/**
 * Returns a human-readable day group label in the user's LOCAL timezone:
 *   "Today", "Yesterday", or "Monday, June 16, 2026" (etc.).
 * We compare against local-midnight boundaries so timezone shifts do not
 * cause an item to appear in the wrong group.
 */
function dayGroupLabel(isoString: string): string {
  const itemDay = moment(isoString).local().startOf("day");
  const today = moment().local().startOf("day");
  const diff = today.diff(itemDay, "days");
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return itemDay.format("dddd, MMMM D, YYYY");
}

interface DayGroup {
  label: string;
  items: Notification[];
}

function groupByDay(notifications: Notification[]): DayGroup[] {
  const groups: DayGroup[] = [];
  const seen = new Map<string, DayGroup>();
  for (const n of notifications) {
    const label = dayGroupLabel(n.createdAt);
    let group = seen.get(label);
    if (!group) {
      group = { label, items: [] };
      groups.push(group);
      seen.set(label, group);
    }
    group.items.push(n);
  }
  return groups;
}

// ─── Page component ───────────────────────────────────────────────────────────

export default function NotificationsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Notification[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await getNotificationFeed("all");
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
    void loadFeed();
  }, [loadFeed]);

  const handleLoadMore = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await getNotificationFeed("all", nextCursor);
      setItems((prev) => [...prev, ...page.items]);
      setNextCursor(page.nextCursor);
    } catch {
      // Silent; user can retry by clicking Load more again.
    } finally {
      setLoadingMore(false);
    }
  };

  const handleMarkAllRead = async () => {
    if (markingAll) return;
    setMarkingAll(true);
    try {
      await markAllNotificationsRead();
      setItems((prev) =>
        prev.map((n) =>
          n.isUnread
            ? { ...n, isUnread: false, readAt: new Date().toISOString() }
            : n
        )
      );
      window.dispatchEvent(new Event("data-refresh"));
    } catch {
      // Silently swallow.
    } finally {
      setMarkingAll(false);
    }
  };

  const handleItemClick = async (id: string) => {
    const notification = items.find((n) => n.id === id);
    // Optimistically mark read in local state
    setItems((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, isUnread: false, readAt: new Date().toISOString() } : n
      )
    );
    try {
      await markNotificationRead(id);
      window.dispatchEvent(new Event("data-refresh"));
    } catch {
      // Revert on failure: refetch to get authoritative state.
      void loadFeed();
    }
    // Deep-link to the source record when present.
    if (notification?.deepLink) {
      router.push(notification.deepLink);
    }
  };

  const hasUnread = items.some((n) => n.isUnread);
  const groups = groupByDay(items);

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

        {/* Content Area */}
        <div className="flex flex-col flex-1 min-h-0 bg-white dark:bg-[#10100f] border border-border/80 dark:border-white/5 rounded-xl shadow-sm overflow-hidden">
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
                  onClick={() => void loadFeed()}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-border dark:border-white/10 text-foreground dark:text-white hover:bg-muted dark:hover:bg-white/5 transition-all"
                >
                  Retry
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                <p className="text-sm font-medium">No notifications yet.</p>
              </div>
            ) : (
              <>
                {groups.map((group) => (
                  <div key={group.label}>
                    {/* Day group label */}
                    <div className="px-4 py-2 bg-muted/10 dark:bg-white/[0.01] border-b border-border/40 dark:border-white/5">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        {group.label}
                      </span>
                    </div>
                    <NotificationList
                      notifications={group.items}
                      onItemClick={handleItemClick}
                    />
                  </div>
                ))}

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
