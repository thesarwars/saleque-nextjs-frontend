import type { PermissionSet } from "./types";

export async function fetchMyPermissions(): Promise<PermissionSet> {
  const res = await fetch("/api/backend/auth/me/permissions", {
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch permissions");
  }
  const data = await res.json();
  return data.permissions as PermissionSet;
}
