"use client";

import { useSyncExternalStore } from "react";
import { hasPermission, subscribePermissions, isLoaded } from "./store";

export function usePermission(perm: string): boolean {
  useSyncExternalStore(subscribePermissions, isLoaded, () => false);
  return hasPermission(perm);
}
