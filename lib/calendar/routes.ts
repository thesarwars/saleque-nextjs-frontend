/**
 * Google Calendar sync API path constants (EPIC-19 / STORY-072).
 *
 * These are BFF-relative paths — do NOT include the API_PROXY_PREFIX ("/api/backend")
 * or the backend-internal prefix ("/api/internal"). The BFF proxy in
 * app/api/backend/[...path]/route.ts automatically prepends /api/internal,
 * so callers pass these paths directly to apiFetch (mirrors lib/integration/routes.ts).
 *
 * Correct: apiFetch(CALENDAR_STATUS)     → /api/backend/calendar/status
 *                                        → proxied to /api/internal/calendar/status
 * Wrong:   apiFetch("/internal/calendar/status")  ← causes double-/internal 404
 */

/** Path for POST /calendar/google/connect — initiate the OAuth flow. */
export const CALENDAR_CONNECT = "/calendar/google/connect" as const;

/** Path for POST /calendar/google/disconnect — revoke the connection (204). */
export const CALENDAR_DISCONNECT = "/calendar/google/disconnect" as const;

/** Path for GET /calendar/status — read the caller's connection status. */
export const CALENDAR_STATUS = "/calendar/status" as const;
