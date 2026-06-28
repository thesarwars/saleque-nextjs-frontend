import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";

// ─── Internal fetch helper (mirrors lib/notification/api.ts) ─────────────────

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function postJson<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_PROXY_PREFIX}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    throw new Error(`Realtime request failed (${res.status})`);
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ─── Realtime ticket (single-use, 30s) ───────────────────────────────────────

/**
 * POST /realtime/ticket → returns a single-use ticket used to authenticate the
 * WebSocket handshake (EPIC-26 / STORY-069). The browser cannot send an auth
 * header on the WS upgrade, so it mints a ticket here and passes it as
 * `ws?ticket=<token>`.
 */
export async function fetchRealtimeTicket(): Promise<string> {
  const data = await postJson<{ ticket: string }>("/realtime/ticket");
  return data.ticket;
}
