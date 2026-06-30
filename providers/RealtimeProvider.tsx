"use client";

import { useRealtime } from "@/hooks/useRealtime";

/**
 * Mounts the realtime WebSocket connection exactly once for the authenticated
 * app shell (EPIC-26 / STORY-069). Renders nothing.
 */
export function RealtimeProvider() {
  useRealtime();
  return null;
}
