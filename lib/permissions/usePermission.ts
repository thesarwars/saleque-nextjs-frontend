"use client";

import { useSyncExternalStore } from "react";
import { hasPermission, subscribePermissions, isLoaded } from "./store";

/**
 * Returns:
 *   null    – permissions not yet loaded (still fetching)
 *   true    – loaded and user has the permission
 *   false   – loaded and user does NOT have the permission
 *
 * Callers that gate UI visibility should use `=== false` so the UI stays
 * visible while loading and only hides once we know access is denied.
 */
export function usePermission(perm: string): boolean | null {
  const loaded = useSyncExternalStore(subscribePermissions, isLoaded, () => false);
  if (!loaded) return null;
  return hasPermission(perm);
}
