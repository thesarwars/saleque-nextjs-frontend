/**
 * Analytics API path constants.
 *
 * These are BFF-relative paths — do NOT include the API_PROXY_PREFIX ("/api/backend")
 * or the backend-internal prefix ("/api/internal"). The BFF proxy in
 * app/api/backend/[...path]/route.ts automatically prepends /api/internal,
 * so callers pass these paths directly to apiFetch.
 *
 * Correct: apiFetch(ANALYTICS_OVERVIEW)   → hits /api/backend/analytics/overview
 *                                         → proxied to /api/internal/analytics/overview
 * Wrong:   apiFetch("/internal/analytics/overview")  ← causes double-/internal 404
 */

export const ANALYTICS_OVERVIEW = "/analytics/overview" as const;
export const ANALYTICS_EXPORT = "/analytics/export" as const;
