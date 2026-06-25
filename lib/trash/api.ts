import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  TrashKind,
  TrashListApiResponse,
  TrashRestoreApiResponse,
  TrashDeleteApiResponse,
  TrashedItem,
} from "@/lib/trash/types";
import { toTrashedItemUI } from "@/lib/trash/types";

// ---- Internal fetch helpers (mirrors lib/lead/api.ts pattern) ----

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
      // fall through to error below
    }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body?.detail?.message ?? body?.detail ?? "Request failed") as Error & { status: number };
    err.status = res.status;
    throw err;
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ---- Public API ----

export interface ListTrashParams {
  kind?: TrashKind;
  limit?: number;
  offset?: number;
}

export interface TrashListResult {
  items: TrashedItem[];
  total: number;
  limit: number;
  offset: number;
}

export async function listTrash(params: ListTrashParams = {}): Promise<TrashListResult> {
  const qs = new URLSearchParams();
  if (params.kind) qs.set("kind", params.kind);
  if (params.limit != null) qs.set("limit", String(params.limit));
  if (params.offset != null) qs.set("offset", String(params.offset));

  const query = qs.toString();
  const data = await apiFetch<TrashListApiResponse>(`/trash${query ? `?${query}` : ""}`);
  return {
    items: data.items.map(toTrashedItemUI),
    total: data.total,
    limit: data.limit,
    offset: data.offset,
  };
}

export async function restoreTrashItem(kind: TrashKind, id: string): Promise<TrashRestoreApiResponse> {
  return apiFetch<TrashRestoreApiResponse>(`/trash/${kind}/${id}/restore`, {
    method: "POST",
  });
}

/** May throw an error with `.status === 403` for non-admin members. */
export async function hardDeleteTrashItem(kind: TrashKind, id: string): Promise<TrashDeleteApiResponse> {
  return apiFetch<TrashDeleteApiResponse>(`/trash/${kind}/${id}`, {
    method: "DELETE",
  });
}

/** Permanently delete ALL trashed items in the workspace (or one kind). Admin/owner only. */
export async function emptyTrash(kind?: TrashKind): Promise<{ deleted: number }> {
  const qs = kind ? `?kind=${kind}` : "";
  return apiFetch<{ deleted: number }>(`/trash${qs}`, { method: "DELETE" });
}
