/**
 * Types for the Google Calendar two-way sync module (EPIC-19 / STORY-072).
 *
 * Mirrors `app/modules/calendar/schemas.py` exactly (snake_case, field for
 * field) — this module never exposes the encrypted token columns, only the
 * non-secret connection metadata the backend serialises.
 */

/**
 * Response for `GET /api/internal/calendar/status`.
 *
 * `connected` is a convenience boolean derived server-side from
 * `status === "connected"` — the frontend does not need to know the full
 * status enum to render the primary connect/disconnect toggle.
 */
export interface CalendarStatusResponse {
  connected: boolean;
  provider: string | null;
  status: string | null;
  last_synced_at: string | null;
  last_error: string | null;
}

/**
 * Response for `POST /api/internal/calendar/google/connect`.
 *
 * `auth_url` is the Google OAuth consent-screen URL the frontend redirects
 * the browser to (`window.location.href = result.auth_url`).
 */
export interface CalendarConnectStartResponse {
  auth_url: string;
}
