import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type { CustomField, CustomFieldApiResponse, CustomFieldCreatePayload, CustomFieldList, CustomFieldListApiResponse, CustomFieldUpdatePayload, CustomFieldValue, CustomFieldValueApiResponse } from "@/lib/custom-field/types";
import { toCustomFieldUI, toCustomFieldValueUI } from "@/lib/custom-field/types";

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

export async function listCustomFields(
  params: { appliesTo?: string; search?: string; limit?: number; offset?: number } = {}
): Promise<CustomFieldList> {
  const qs = new URLSearchParams();
  if (params.appliesTo) qs.set("applies_to", params.appliesTo);
  if (params.search)    qs.set("search", params.search);
  if (params.limit != null)  qs.set("limit",  String(params.limit));
  if (params.offset != null) qs.set("offset", String(params.offset));
  const query = qs.toString();
  const data = await apiFetch<CustomFieldListApiResponse | CustomFieldApiResponse[]>(`/custom-fields${query ? `?${query}` : ""}`);
  // backward-compat: old backend returns a flat array
  if (Array.isArray(data)) {
    let filtered = data;
    if (params.search) {
      const q = params.search.toLowerCase();
      filtered = filtered.filter(f => f.name.toLowerCase().includes(q));
    }
    const offset = params.offset ?? 0;
    const limit  = params.limit  ?? 20;
    const page   = filtered.slice(offset, offset + limit);
    return { items: page.map(toCustomFieldUI), total: filtered.length, hasMore: offset + limit < filtered.length };
  }
  return { items: data.items.map(toCustomFieldUI), total: data.total, hasMore: data.has_more };
}

export type RecordKind = "lead" | "account" | "deal" | "task";

export async function updateCustomField(fieldId: string, payload: CustomFieldUpdatePayload): Promise<CustomField> {
  const data = await apiFetch<CustomFieldApiResponse>(`/custom-fields/${fieldId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return toCustomFieldUI(data);
}

export async function deleteCustomField(fieldId: string): Promise<void> {
  await apiFetch(`/custom-fields/${fieldId}`, { method: "DELETE" });
}

export async function createCustomField(payload: CustomFieldCreatePayload): Promise<CustomField> {
  const data = await apiFetch<CustomFieldApiResponse>("/custom-fields", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return toCustomFieldUI(data);
}

export async function getCustomFieldValues(
  kind: RecordKind,
  recordId: string,
): Promise<CustomFieldValue[]> {
  const data = await apiFetch<CustomFieldValueApiResponse[]>(`/records/${kind}/${recordId}/custom-fields`);
  return data.map(toCustomFieldValueUI);
}

export async function setCustomFieldValue(
  kind: RecordKind,
  recordId: string,
  fieldId: string,
  value: unknown,
): Promise<void> {
  await apiFetch(`/records/${kind}/${recordId}/custom-fields/${fieldId}`, {
    method: "POST",
    body: JSON.stringify({ value }),
  });
}
