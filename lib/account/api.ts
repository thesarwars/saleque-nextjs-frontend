import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  Account,
  AccountApiResponse,
  AccountCreatePayload,
  AccountListResponse,
  AccountUpdatePayload,
} from "@/lib/account/types";
import { toAccountUI } from "@/lib/account/types";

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
  ownerUserId?: string;
  q?: string;
  cursor?: string;
  limit?: number;
}

export async function listAccounts(
  params: ListAccountsParams = {}
): Promise<{ items: Account[]; nextCursor: string | null; total: number }> {
  const qs = new URLSearchParams();
  if (params.status) qs.set("status", params.status);
  if (params.industry) qs.set("industry", params.industry);
  if (params.segment) qs.set("segment", params.segment);
  if (params.ownerUserId) qs.set("owner_user_id", params.ownerUserId);
  if (params.q) qs.set("q", params.q);
  if (params.cursor) qs.set("cursor", params.cursor);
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
