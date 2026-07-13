import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  Lead,
  LeadApiResponse,
  LeadCreatePayload,
  LeadListResponse,
  LeadUpdatePayload,
} from "@/lib/lead/types";
import { toLeadUI as _toLeadUI } from "@/lib/lead/types";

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
    throw new Error(body?.detail?.message ?? body?.detail ?? "Request failed");
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

/** Server-side sort keys; direction is fixed per key by the backend keyset cursor. */
export type LeadSort = "updated_at" | "name" | "deal_potential";

export interface ListLeadsParams {
  status?: string;
  source?: string;
  ownerUserId?: string;
  accountId?: string;
  tagId?: string;
  /** ISO datetimes — leads created in [createdFrom, createdTo); analytics drill-down. */
  createdFrom?: string;
  createdTo?: string;
  q?: string;
  sort?: LeadSort;
  cursor?: string;
  /** 0-based row offset for numbered-page pagination (mutually exclusive with cursor). */
  offset?: number;
  limit?: number;
}

export async function listLeads(params: ListLeadsParams = {}): Promise<{ items: Lead[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams();
  if (params.status) qs.set("status", params.status);
  if (params.source) qs.set("source", params.source);
  if (params.ownerUserId) qs.set("owner_user_id", params.ownerUserId);
  if (params.accountId) qs.set("account_id", params.accountId);
  if (params.tagId) qs.set("tag_id", params.tagId);
  if (params.createdFrom) qs.set("created_from", params.createdFrom);
  if (params.createdTo) qs.set("created_to", params.createdTo);
  if (params.q) qs.set("q", params.q);
  if (params.sort) qs.set("sort", params.sort);
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.offset !== undefined) qs.set("offset", String(params.offset));
  if (params.limit) qs.set("limit", String(params.limit));

  const query = qs.toString();
  const data = await apiFetch<LeadListResponse>(`/leads${query ? `?${query}` : ""}`);
  return {
    items: data.items.map(_toLeadUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}

export async function getLead(leadId: string): Promise<Lead> {
  const data = await apiFetch<LeadApiResponse>(`/leads/${leadId}`);
  return _toLeadUI(data);
}

export async function createLead(payload: LeadCreatePayload): Promise<Lead> {
  const data = await apiFetch<LeadApiResponse>("/leads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return _toLeadUI(data);
}

export async function updateLead(leadId: string, payload: LeadUpdatePayload): Promise<Lead> {
  const data = await apiFetch<LeadApiResponse>(`/leads/${leadId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return _toLeadUI(data);
}

export async function deleteLead(leadId: string): Promise<void> {
  await apiFetch(`/leads/${leadId}`, { method: "DELETE" });
}

export interface BulkResult {
  results: Array<{ id: string; ok: boolean; error?: string | null }>;
  succeeded: number;
  failed: number;
}

export async function bulkDelete(ids: string[]): Promise<BulkResult> {
  return apiFetch<BulkResult>("/leads/bulk", {
    method: "POST",
    body: JSON.stringify({ action: "delete", ids }),
  });
}

export async function bulkAssignOwner(ids: string[], ownerUserId: string): Promise<BulkResult> {
  return apiFetch<BulkResult>("/leads/bulk", {
    method: "POST",
    body: JSON.stringify({ action: "assign_owner", ids, owner_user_id: ownerUserId }),
  });
}

export async function bulkTag(ids: string[], tagName: string): Promise<BulkResult> {
  return apiFetch<BulkResult>("/leads/bulk", {
    method: "POST",
    body: JSON.stringify({ action: "tag", ids, tag_name: tagName }),
  });
}

export async function exportLeads(ids: string[]): Promise<void> {
  let res = await doFetch("/leads/bulk", {
    method: "POST",
    body: JSON.stringify({ action: "export", ids }),
  });
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken();
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
        res = await doFetch("/leads/bulk", {
          method: "POST",
          body: JSON.stringify({ action: "export", ids }),
        });
      }
    } catch { /* fall through */ }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.detail?.message ?? body?.detail ?? "Export failed");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "leads.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export interface ImportResult {
  imported: number;
  failed: number;
  total: number;
  results: Array<{ row: number; full_name: string; ok: boolean; error?: string | null }>;
}

export async function importLeads(file: File): Promise<ImportResult> {
  const token = getClientAccessToken();
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
  const formData = new FormData();
  formData.append("file", file);

  const attempt = () =>
    fetch(`${API_PROXY_PREFIX}/leads/import`, {
      method: "POST",
      credentials: "include",
      headers,
      body: formData,
    });

  let res = await attempt();
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken();
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
        headers["Authorization"] = `Bearer ${newToken}`;
        res = await attempt();
      }
    } catch { /* fall through */ }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.detail?.message ?? body?.detail ?? "Import failed");
  }
  return res.json();
}

export async function convertToDeal(leadId: string): Promise<Record<string, unknown>> {
  const data = await apiFetch<{ prefill: Record<string, unknown> }>(`/leads/${leadId}/convert-to-deal`, {
    method: "POST",
  });
  return data.prefill;
}
