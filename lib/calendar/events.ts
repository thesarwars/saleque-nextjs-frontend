/**
 * `?google=connected|error` query-param helpers (EPIC-19 / STORY-072).
 *
 * The Google Calendar OAuth callback (`GET /api/internal/calendar/google/callback`,
 * server-side, no JWT) redirects the browser back to
 * `${frontend_url}/settings/profile?google=connected` on success or
 * `?google=error` on any failure (invalid/expired state, exchange failure,
 * ...) — never leaking details to the browser. These helpers let the
 * profile page read that param on mount and clean it up afterwards, mirroring
 * how IntegrationsComponent handles `?slack=connected|error`.
 */

export const GOOGLE_CALENDAR_QUERY_PARAM = "google";

export type GoogleCalendarQueryResult = "connected" | "error";

/**
 * Parse the `?google=` query param into a typed result.
 *
 * Returns `null` when the param is absent or holds an unrecognized value.
 */
export function parseGoogleCalendarQueryParam(
  search: URLSearchParams
): GoogleCalendarQueryResult | null {
  const value = search.get(GOOGLE_CALENDAR_QUERY_PARAM);
  if (value === "connected" || value === "error") return value;
  return null;
}

/**
 * Return a copy of `url` with the `?google=` query param removed.
 *
 * Used to clean up the URL after showing the connect/error banner, without
 * triggering a page reload (`window.history.replaceState`).
 */
export function stripGoogleCalendarQueryParam(url: URL): URL {
  const clean = new URL(url.toString());
  clean.searchParams.delete(GOOGLE_CALENDAR_QUERY_PARAM);
  return clean;
}
