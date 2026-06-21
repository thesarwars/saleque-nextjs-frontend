import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  Attachment,
  AttachmentApiResponse,
  AttachmentListApiResponse,
  ListAttachmentsParams,
} from "@/lib/attachment/types";
import { toAttachmentUI } from "@/lib/attachment/types";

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

/**
 * Variant that skips the JSON Content-Type header so the browser can set the
 * multipart/form-data boundary automatically when uploading FormData.
 */
async function doFetchMultipart(
  path: string,
  options?: RequestInit
): Promise<Response> {
  const token = getClientAccessToken();
  const headers = new Headers(options?.headers ?? {});
  if (token) headers.set("Authorization", `Bearer ${token}`);
  // Do NOT set Content-Type — the browser must set it with the boundary.
  return fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    ...options,
    headers,
  });
}

async function apiFetchMultipart<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  let res = await doFetchMultipart(path, options);
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken();
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
        res = await doFetchMultipart(path, options);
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

// ─── Public API functions ─────────────────────────────────────────────────────

/**
 * Upload a single file immediately.
 * Uses multipart/form-data with the field name `file` (matches the FastAPI
 * `UploadFile` parameter in `upload_attachment`).
 * No manual Content-Type is set — the browser injects the multipart boundary.
 */
export async function uploadAttachment(file: File): Promise<Attachment> {
  const form = new FormData();
  form.append("file", file);
  const data = await apiFetchMultipart<AttachmentApiResponse>("/attachments", {
    method: "POST",
    body: form,
  });
  return toAttachmentUI(data);
}

/**
 * Link already-uploaded attachments to a parent record.
 * POST /attachments/attach  { attachment_ids, parent_kind, parent_id, usage }
 */
export async function attachAttachments(
  attachmentIds: string[],
  parentKind: string,
  parentId: string,
  usage = ""
): Promise<void> {
  await apiFetch("/attachments/attach", {
    method: "POST",
    body: JSON.stringify({
      attachment_ids: attachmentIds,
      parent_kind: parentKind,
      parent_id: parentId,
      usage,
    }),
  });
}

/**
 * List attachments with optional filters.
 * Generic — callers pass parent_kind/parent_id to scope by entity type.
 */
export async function listAttachments(
  params: ListAttachmentsParams = {}
): Promise<{ items: Attachment[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams();
  if (params.parent_kind) qs.set("parent_kind", params.parent_kind);
  if (params.parent_id) qs.set("parent_id", params.parent_id);
  if (params.usage) qs.set("usage", params.usage);
  if (params.mime_type) qs.set("mime_type", params.mime_type);
  if (params.uploaded_by) qs.set("uploaded_by", params.uploaded_by);
  if (params.is_temporary !== undefined)
    qs.set("is_temporary", String(params.is_temporary));
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.limit !== undefined) qs.set("limit", String(params.limit));

  const query = qs.toString();
  const data = await apiFetch<AttachmentListApiResponse>(
    `/attachments${query ? `?${query}` : ""}`
  );
  return {
    items: data.items.map(toAttachmentUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}

/**
 * Soft-delete an attachment from the whole workspace library.
 * DELETE /attachments/{id}  (204 No Content)
 *
 * This removes the universal file everywhere. To remove a file from a single
 * record only, use `detachAttachment` instead.
 */
export async function deleteAttachment(id: string): Promise<void> {
  await apiFetch(`/attachments/${id}`, { method: "DELETE" });
}

/**
 * Detach an attachment from a single parent record, leaving the universal
 * workspace file intact.
 * DELETE /attachments/{id}/links?parent_kind=&parent_id=[&usage=]  (204)
 */
export async function detachAttachment(
  attachmentId: string,
  parentKind: string,
  parentId: string,
  usage?: string
): Promise<void> {
  const qs = new URLSearchParams({
    parent_kind: parentKind,
    parent_id: parentId,
  });
  if (usage !== undefined) qs.set("usage", usage);
  await apiFetch(`/attachments/${attachmentId}/links?${qs.toString()}`, {
    method: "DELETE",
  });
}

/**
 * Returns the proxied authenticated download URL for a given attachment.
 * Safe to use as `<img src>` or an `<a href>` download link — auth cookies
 * are forwarded by the BFF proxy.
 */
export function attachmentDownloadUrl(id: string): string {
  return `${API_PROXY_PREFIX}/attachments/${id}/download`;
}

/**
 * Best URL to render/download an attachment. Prefers the backend's absolute
 * URL when present (e.g. an S3 presigned URL — loads directly, no proxy/auth);
 * falls back to the proxied API download route (local-filesystem backend).
 */
export function resolveAttachmentUrl(att: { id: string; url: string | null }): string {
  return att.url && /^https?:\/\//i.test(att.url)
    ? att.url
    : attachmentDownloadUrl(att.id);
}
