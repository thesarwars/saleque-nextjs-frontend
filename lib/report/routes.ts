/**
 * Report API path constants.
 *
 * These are BFF-relative paths — do NOT include the API_PROXY_PREFIX ("/api/backend")
 * or the backend-internal prefix ("/api/internal"). The BFF proxy in
 * app/api/backend/[...path]/route.ts automatically prepends /api/internal,
 * so callers pass these paths directly to apiFetch.
 *
 * Correct: apiFetch(REPORTS)              → hits /api/backend/reports
 *                                         → proxied to /api/internal/reports
 * Correct: apiFetch(reportPath(id))       → hits /api/backend/reports/:id
 * Wrong:   apiFetch("/internal/reports")  ← causes double-/internal 404
 */

export const REPORTS = "/reports" as const;

/** Path for GET/PATCH/DELETE on a single saved report. */
export function reportPath(id: string): string {
  return `/reports/${id}`;
}

/** Path for POST /reports/:id/run — executes the report query and returns rows. */
export function runPath(id: string): string {
  return `/reports/${id}/run`;
}
