"use client";

import { useEffect, useRef } from "react";
import { getRealtimeWsUrl } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { fetchRealtimeTicket } from "@/lib/realtime/api";

const MAX_BACKOFF_MS = 30_000;

/** Shape of an event pushed over the realtime channel. */
interface RealtimeMessage {
  type?: "ready" | "notification" | "record_update" | "resync";
  entity?: string;
  id?: string;
  action?: string;
  [key: string]: unknown;
}

/**
 * Opens a single authenticated WebSocket to the realtime backend (EPIC-26 /
 * STORY-069) and keeps it alive with exponential-backoff reconnects
 * (1s, 2s, 4s … capped at 30s).
 *
 * Rather than threading a typed event bus through the app, incoming events are
 * surfaced as DOM events so existing consumers can react with no coupling:
 *   - `notification` / `ready` / `resync` → dispatch `"data-refresh"`, which the
 *     notification bell already listens for (refetches unread-count + recent).
 *     `ready` fires on every (re)connect, which fills any gap missed while
 *     disconnected — the watermark replay.
 *   - `record_update` → dispatch `"data-refresh"` plus a typed
 *     `"realtime:record_update"` CustomEvent (detail = the message) so views
 *     like the deal Kanban can refetch when another user changes a record.
 *
 * Mount this exactly once, inside the authenticated app shell.
 */
export function useRealtime(): void {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptRef = useRef(0);
  const stoppedRef = useRef(false);

  useEffect(() => {
    stoppedRef.current = false;

    const dispatchDataRefresh = () => {
      window.dispatchEvent(new Event("data-refresh"));
    };

    const handleMessage = (msg: RealtimeMessage) => {
      switch (msg.type) {
        case "ready":
        case "notification":
        case "resync":
          dispatchDataRefresh();
          break;
        case "record_update":
          dispatchDataRefresh();
          window.dispatchEvent(
            new CustomEvent("realtime:record_update", { detail: msg })
          );
          break;
        default:
          break;
      }
    };

    const scheduleReconnect = () => {
      if (stoppedRef.current) return;
      const delay = Math.min(MAX_BACKOFF_MS, 1000 * 2 ** attemptRef.current);
      attemptRef.current += 1;
      reconnectTimerRef.current = setTimeout(() => {
        void connect();
      }, delay);
    };

    const connect = async () => {
      if (stoppedRef.current) return;
      // Only attempt while authenticated; otherwise back off and retry.
      if (!getClientAccessToken()) {
        scheduleReconnect();
        return;
      }

      let ticket: string;
      try {
        ticket = await fetchRealtimeTicket();
      } catch {
        scheduleReconnect();
        return;
      }
      if (stoppedRef.current) return;

      let ws: WebSocket;
      try {
        ws = new WebSocket(
          `${getRealtimeWsUrl()}?ticket=${encodeURIComponent(ticket)}`
        );
      } catch {
        scheduleReconnect();
        return;
      }
      wsRef.current = ws;

      ws.onopen = () => {
        attemptRef.current = 0; // reset backoff once connected
      };
      ws.onmessage = (event) => {
        try {
          handleMessage(JSON.parse(event.data) as RealtimeMessage);
        } catch {
          // Ignore malformed frames.
        }
      };
      ws.onclose = () => {
        wsRef.current = null;
        scheduleReconnect();
      };
      ws.onerror = () => {
        // `onclose` always follows `onerror`; let it drive the reconnect.
      };
    };

    void connect();

    return () => {
      stoppedRef.current = true;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      const ws = wsRef.current;
      if (ws) {
        ws.onclose = null; // prevent reconnect on intentional teardown
        ws.close();
        wsRef.current = null;
      }
    };
  }, []);
}
