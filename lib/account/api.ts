import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  Account,
  AccountApiResponse,
  AccountCreatePayload,
  AccountListResponse,
  AccountUpdatePayload,
  BulkResult,
} from "@/lib/account/types";
import { toAccountUI } from "@/lib/account/types";
import type { Lead as LeadType, LeadApiResponse } from "@/lib/lead/types";
import { toLeadUI } from "@/lib/lead/types";
import type { Deal, DealApiResponse } from "@/lib/deal/types";
import { toDealUI } from "@/lib/deal/types";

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

export interface ListAccountsParams {
  status?: string;
  industry?: string;
  segment?: string;
  region?: string;
  ownerUserId?: string;
  tagId?: string;
  q?: string;
  sort?: "updated_at" | "name" | "last_activity";
  cursor?: string;
  /** 0-based row offset for numbered-page pagination (mutually exclusive with cursor). */
  offset?: number;
  limit?: number;
}

export async function listAccounts(
  params: ListAccountsParams = {}
): Promise<{ items: Account[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams();
  if (params.status) qs.set("status", params.status);
  if (params.industry) qs.set("industry", params.industry);
  if (params.segment) qs.set("segment", params.segment);
  if (params.region) qs.set("region", params.region);
  if (params.ownerUserId) qs.set("owner_user_id", params.ownerUserId);
  if (params.tagId) qs.set("tag_id", params.tagId);
  if (params.q) qs.set("q", params.q);
  if (params.sort) qs.set("sort", params.sort);
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.offset !== undefined) qs.set("offset", String(params.offset));
  if (params.limit) qs.set("limit", String(params.limit));

  const query = qs.toString();
  const data = await apiFetch<AccountListResponse>(`/accounts${query ? `?${query}` : ""}`);
  return {
    items: data.items.map(toAccountUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}

export async function getAccount(accountId: string): Promise<Account> {
  const data = await apiFetch<AccountApiResponse>(`/accounts/${accountId}`);
  return toAccountUI(data);
}

export async function createAccount(payload: AccountCreatePayload): Promise<Account> {
  const data = await apiFetch<AccountApiResponse>("/accounts", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return toAccountUI(data);
}

export async function updateAccount(accountId: string, payload: AccountUpdatePayload): Promise<Account> {
  const data = await apiFetch<AccountApiResponse>(`/accounts/${accountId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return toAccountUI(data);
}

export async function deleteAccount(accountId: string): Promise<void> {
  await apiFetch(`/accounts/${accountId}`, { method: "DELETE" });
}

export async function getAccountContacts(
  accountId: string,
  params: { cursor?: string; offset?: number; limit?: number } = {}
): Promise<{ items: LeadType[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams();
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.offset !== undefined) qs.set("offset", String(params.offset));
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();
  const data = await apiFetch<{ items: LeadApiResponse[]; next_cursor: string | null; total: number }>(
    `/accounts/${accountId}/contacts${query ? `?${query}` : ""}`
  );
  return {
    items: data.items.map(toLeadUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}

export async function getAccountDeals(
  accountId: string,
  params: { cursor?: string; offset?: number; limit?: number } = {}
): Promise<{ items: Deal[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams();
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.offset !== undefined) qs.set("offset", String(params.offset));
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();
  const data = await apiFetch<{ items: DealApiResponse[]; next_cursor: string | null; total: number }>(
    `/accounts/${accountId}/deals${query ? `?${query}` : ""}`
  );
  return {
    items: data.items.map(toDealUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}

export async function bulkDeleteAccounts(ids: string[]): Promise<BulkResult> {
  return apiFetch<BulkResult>("/accounts/bulk", {
    method: "POST",
    body: JSON.stringify({ action: "delete", ids }),
  });
}

export async function bulkAssignAccountOwner(ids: string[], ownerUserId: string): Promise<BulkResult> {
  return apiFetch<BulkResult>("/accounts/bulk", {
    method: "POST",
    body: JSON.stringify({ action: "assign_owner", ids, owner_user_id: ownerUserId }),
  });
}

export async function bulkTagAccounts(ids: string[], tagName: string): Promise<BulkResult> {
  return apiFetch<BulkResult>("/accounts/bulk", {
    method: "POST",
    body: JSON.stringify({ action: "tag", ids, tag_name: tagName }),
  });
}

export async function exportAccounts(ids: string[]): Promise<void> {
  let res = await doFetch("/accounts/bulk", {
    method: "POST",
    body: JSON.stringify({ action: "export", ids }),
  });
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken();
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
        res = await doFetch("/accounts/bulk", {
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
  a.download = "accounts.csv";
  a.click();
  URL.revokeObjectURL(url);
}
