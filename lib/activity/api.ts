import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type { Activity as ActivityUI } from "@/components/shared/CommonPageDetailsComponent/types";

export interface ActivityApiResponse {
  id: string;
  workspace_id: string;
  actor_user_id: string | null;
  parent_kind: string;
  parent_id: string | null;
  kind: string;
  direction: string | null;
  subject: string | null;
  body: string | null;
  payload: unknown;
  occurred_at: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityListResponse {
  items: ActivityApiResponse[];
  next_cursor: string | null;
  total: number;
}

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function doFetch(path: string, options?: RequestInit): Promise<Response> {
  return fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
    ...options,
  });
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken();
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
        res = await doFetch(path, options);
      }
    } catch {
      // fall through
    }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.detail?.message ?? body?.detail ?? "Request failed");
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

const KIND_TO_UI: Record<string, ActivityUI["type"]> = {
  note: "notes",
  email: "Email",
  call: "Call",
  meeting: "Meeting",
};

export function toActivityUI(r: ActivityApiResponse): ActivityUI {
  const occurred = new Date(r.occurred_at);
  return {
    id: r.id,
    type: KIND_TO_UI[r.kind] ?? "notes",
    title: r.subject || r.kind.replace("_", " "),
    description: r.body ?? "",
    date: occurred.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    time: occurred.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

export interface CreateActivityPayload {
  parent_kind: "lead" | "account" | "deal" | "task";
  parent_id: string;
  kind: "note" | "email" | "call" | "meeting";
  subject?: string;
  body?: string;
  occurred_at?: string;
}

export async function createActivity(payload: CreateActivityPayload): Promise<ActivityUI> {
  const data = await apiFetch<ActivityApiResponse>("/activities", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return toActivityUI(data);
}

export async function listActivities(
  parentKind: "lead" | "account" | "deal" | "task",
  parentId: string,
  params: { cursor?: string; limit?: number } = {}
): Promise<{ items: ActivityUI[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams({ parent_kind: parentKind, parent_id: parentId });
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.limit) qs.set("limit", String(params.limit));
  const data = await apiFetch<ActivityListResponse>(`/activities?${qs.toString()}`);
  return {
    items: data.items.map(toActivityUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}
