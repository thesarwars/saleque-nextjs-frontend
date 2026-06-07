import { getClientAccessToken } from "@/lib/auth/userProfile";
import type { PermissionSet } from "./types";

export async function fetchMyPermissions(): Promise<PermissionSet> {
  const token = getClientAccessToken();
  const res = await fetch("/api/backend/auth/me/permissions", {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch permissions");
  }
  const data = await res.json();
  return data.permissions as PermissionSet;
}
