import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type { Tag, TagApiResponse, TagCreatePayload, TagListResponse } from "@/lib/tag/types";
import { toTagUI } from "@/lib/tag/types";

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
    // Backend AppError shape is { error: { code, message } }; pydantic uses detail.
    throw new Error(
      body?.error?.message ??
        body?.detail?.message ??
        (typeof body?.detail === "string" ? body.detail : undefined) ??
        "Request failed"
    );
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export async function listTags(
  params: { limit?: number; offset?: number } = {}
): Promise<{ items: Tag[]; total: number; hasMore: boolean }> {
  const qs = new URLSearchParams();
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.offset) qs.set("offset", String(params.offset));
  const query = qs.toString();
  const data = await apiFetch<TagListResponse | TagApiResponse[]>(`/tags${query ? `?${query}` : ""}`);
  // handle both old flat-array and new paginated-object response shapes
  if (Array.isArray(data)) {
    const offset = params.offset ?? 0;
    const limit = params.limit ?? 10;
    const page = data.slice(offset, offset + limit);
    return { items: page.map(toTagUI), total: data.length, hasMore: offset + limit < data.length };
  }
  return { items: data.items.map(toTagUI), total: data.total, hasMore: data.has_more };
}

export async function createTag(payload: TagCreatePayload): Promise<Tag> {
  const data = await apiFetch<TagApiResponse>("/tags", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return toTagUI(data);
}

export async function deleteTag(tagId: string): Promise<void> {
  await apiFetch(`/tags/${tagId}`, { method: "DELETE" });
}

export type RecordKind = "lead" | "account" | "deal" | "contact" | "task";

export async function tagRecord(
  kind: RecordKind,
  recordId: string,
  options: { tagId?: string; name?: string; color?: string },
): Promise<void> {
  await apiFetch(`/records/${kind}/${recordId}/tags`, {
    method: "POST",
    body: JSON.stringify({ tag_id: options.tagId, name: options.name, color: options.color }),
  });
}

export async function untagRecord(kind: RecordKind, recordId: string, tagId: string): Promise<void> {
  await apiFetch(`/records/${kind}/${recordId}/tags/${tagId}`, { method: "DELETE" });
}
