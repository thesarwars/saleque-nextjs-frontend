import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  AuditLogListApiResponse,
  AuditLogListResult,
  ListAuditLogParams,
} from "@/lib/audit-log/types";
import { toAuditLogEntryUI } from "@/lib/audit-log/types";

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

export async function listAuditLog(
  params: ListAuditLogParams = {}
): Promise<AuditLogListResult> {
  const qs = new URLSearchParams();
  if (params.actorUserId) qs.set("actor_user_id", params.actorUserId);
  if (params.eventKind) qs.set("event_kind", params.eventKind);
  if (params.dateFrom) qs.set("date_from", params.dateFrom);
  if (params.dateTo) qs.set("date_to", params.dateTo);
  if (params.cursor) qs.set("cursor", params.cursor);
  if (params.limit) qs.set("limit", String(params.limit));

  const query = qs.toString();
  const data = await apiFetch<AuditLogListApiResponse>(
    `/audit-log${query ? `?${query}` : ""}`
  );

  return {
    items: data.items.map(toAuditLogEntryUI),
    nextCursor: data.next_cursor,
    total: data.total,
  };
}

export async function exportAuditLogCsv(
  params: Omit<ListAuditLogParams, "cursor" | "limit">
): Promise<void> {
  const qs = new URLSearchParams();
  if (params.actorUserId) qs.set("actor_user_id", params.actorUserId);
  if (params.eventKind) qs.set("event_kind", params.eventKind);
  if (params.dateFrom) qs.set("date_from", params.dateFrom);
  if (params.dateTo) qs.set("date_to", params.dateTo);
  qs.set("format", "csv");

  const path = `/audit-log?${qs.toString()}`;

  // For CSV we need a direct fetch so we can read the blob, replicating the
  // 401-retry pattern from the lead module. We deliberately send Accept: text/csv
  // and NOT Content-Type: application/json (this is a body-less GET) so there is
  // no chance the proxy content-negotiates a JSON response over the format=csv param.
  const csvFetch = () =>
    fetch(`${API_PROXY_PREFIX}${path}`, {
      credentials: "include",
      headers: { Accept: "text/csv", ...authHeaders() },
    });

  let res = await csvFetch();
  if (res.status === 401) {
    try {
      const newToken = await getNewAccessToken();
      if (newToken) {
        document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
        res = await csvFetch();
      }
    } catch {
      // fall through to error below
    }
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.detail?.message ?? body?.detail ?? "Export failed");
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "audit-log.csv";
  a.click();
  URL.revokeObjectURL(url);
}
