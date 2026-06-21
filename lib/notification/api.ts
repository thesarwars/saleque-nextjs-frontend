import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  Notification,
  NotificationApiResponse,
  NotificationFeedApiResponse,
  UnreadCountApiResponse,
} from "@/lib/notification/types";
import { toNotificationUI } from "@/lib/notification/types";

// ─── Internal fetch helpers (mirrors lib/task/api.ts) ────────────────────────

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function doFetch(path: string, options?: RequestInit): Promise<Response> {
  return fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
  });
}

async function _retryOn401(
  path: string,
  options: RequestInit | undefined,
  res: Response
): Promise<Response> {
  if (res.status !== 401) return res;
  try {
    const newToken = await getNewAccessToken();
    if (newToken) {
      document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
      return await doFetch(path, options);
    }
  } catch {
    // fall through
  }
  return res;
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  res = await _retryOn401(path, options, res);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.detail?.message ?? body?.detail ?? "Request failed");
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ─── Notification API functions ───────────────────────────────────────────────

/**
 * GET /notifications/unread-count
 * Returns the number of unread notifications for the current user.
 */
export async function getUnreadCount(): Promise<number> {
  const data = await apiFetch<UnreadCountApiResponse>("/notifications/unread-count");
  return data.count;
}

/**
 * GET /notifications/recent?limit=<n>
 * Returns the most recent notifications for the current user.
 */
export async function getRecentNotifications(limit = 10): Promise<Notification[]> {
  const data = await apiFetch<NotificationFeedApiResponse>(
    `/notifications/recent?limit=${limit}`
  );
  const items: NotificationApiResponse[] = Array.isArray(data)
    ? (data as NotificationApiResponse[])
    : data.items;
  return items.map(toNotificationUI);
}

/**
 * POST /notifications/{id}/read
 * Marks a single notification as read (returns 200 with the updated notification).
 */
export async function markNotificationRead(id: string): Promise<void> {
  await apiFetch(`/notifications/${id}/read`, { method: "POST" });
}
