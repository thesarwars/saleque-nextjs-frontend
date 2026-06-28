/** Client-facing API prefix (Next.js BFF proxy → FastAPI `/api/internal`). */
export const API_PROXY_PREFIX = "/api/backend";

export function backendAuthPath(suffix: string): string {
  const path = suffix.startsWith("/") ? suffix : `/${suffix}`;
  return `${API_PROXY_PREFIX}/auth${path}`;
}

export function getAppOrigin(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

/**
 * Direct WebSocket URL to the FastAPI realtime endpoint (EPIC-26 / STORY-069).
 *
 * The browser connects to the backend directly — the Next.js `/api/backend`
 * proxy is an HTTP route handler and cannot upgrade a WebSocket. Authentication
 * is carried by a single-use `?ticket=` query param (see `lib/realtime/api.ts`).
 */
export function getRealtimeWsUrl(): string {
  return (
    process.env.NEXT_PUBLIC_REALTIME_WS_URL ??
    "ws://localhost:8000/api/internal/ws"
  );
}
