"use client";

import { useSyncExternalStore } from "react";

import { getUserProfile, PROFILE_UPDATED_EVENT } from "@/lib/auth/userProfile";

export type CachedProfileSnapshot = {
  name: string | null;
  email: string | null;
};

const emptySnapshot: CachedProfileSnapshot = {
  name: null,
  email: null,
};

/** Primitive snapshot so useSyncExternalStore can compare by value (not object identity). */
function getSnapshotKey(enabled: boolean): string {
  if (!enabled || typeof window === "undefined") return "";
  const profile = getUserProfile();
  if (!profile) return "";
  return JSON.stringify({
    email: profile.email,
    name: profile.full_name,
  });
}

function snapshotFromKey(key: string): CachedProfileSnapshot {
  if (!key) return emptySnapshot;
  try {
    const parsed = JSON.parse(key) as { email?: string; name?: string };
    return {
      name: parsed.name?.trim() || null,
      email: parsed.email?.trim() || null,
    };
  } catch {
    return emptySnapshot;
  }
}

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener(PROFILE_UPDATED_EVENT, onStoreChange);
  return () => window.removeEventListener(PROFILE_UPDATED_EVENT, onStoreChange);
}

/** Session profile from localStorage; updates when save/clear profile runs. */
export function useCachedProfileSnapshot(enabled = true): CachedProfileSnapshot {
  const key = useSyncExternalStore(
    subscribe,
    () => getSnapshotKey(enabled),
    () => ""
  );
  return snapshotFromKey(key);
}
