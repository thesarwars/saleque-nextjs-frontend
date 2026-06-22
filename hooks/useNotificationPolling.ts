"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getUnreadCount,
  getRecentNotifications,
  markNotificationRead,
} from "@/lib/notification/api";
import type { Notification } from "@/lib/notification/types";

const POLL_INTERVAL_MS = 30_000;

export interface NotificationPollingResult {
  unreadCount: number;
  recent: Notification[];
  refetch: () => void;
  markRead: (id: string) => Promise<void>;
}

/**
 * Polls GET /notifications/unread-count every 30 s and fetches recent
 * notifications. Pauses when the tab is hidden; resumes + immediately
 * refetches on visibility restore. Safe against setState-after-unmount.
 */
export function useNotificationPolling(): NotificationPollingResult {
  const [unreadCount, setUnreadCount] = useState(0);
  const [recent, setRecent] = useState<Notification[]>([]);
  const mountedRef = useRef(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      const [count, items] = await Promise.all([
        getUnreadCount(),
        getRecentNotifications(10),
      ]);
      if (!mountedRef.current) return;
      setUnreadCount(count);
      setRecent(items);
    } catch {
      // Silently swallow — polling errors should not crash the UI
    }
  }, []);

  const startPolling = useCallback(() => {
    if (intervalRef.current !== null) return;
    intervalRef.current = setInterval(() => {
      if (document.visibilityState !== "hidden") {
        void fetchAll();
      }
    }, POLL_INTERVAL_MS);
  }, [fetchAll]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Visibility change: pause when hidden, resume + immediate fetch when visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        stopPolling();
      } else {
        void fetchAll();
        startPolling();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchAll, startPolling, stopPolling]);

  // data-refresh: fired by inbox/notifications pages after mark-read actions
  // so the bell count + recent list stay consistent without waiting for the
  // next 30-second poll tick.
  useEffect(() => {
    const handleDataRefresh = () => {
      void fetchAll();
    };
    window.addEventListener("data-refresh", handleDataRefresh);
    return () => {
      window.removeEventListener("data-refresh", handleDataRefresh);
    };
  }, [fetchAll]);

  // Initial fetch + start polling on mount; cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    // fetchAll is async; setState is called only in its .then() callback — not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchAll();
    startPolling();
    return () => {
      mountedRef.current = false;
      stopPolling();
    };
  }, [fetchAll, startPolling, stopPolling]);

  const refetch = useCallback(() => {
    void fetchAll();
  }, [fetchAll]);

  const markRead = useCallback(
    async (id: string) => {
      await markNotificationRead(id);
      if (!mountedRef.current) return;
      // Optimistically update local state, then re-sync from server
      setRecent((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, isUnread: false, readAt: new Date().toISOString() } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      // Re-fetch to get authoritative server state
      void fetchAll();
    },
    [fetchAll]
  );

  return { unreadCount, recent, refetch, markRead };
}
