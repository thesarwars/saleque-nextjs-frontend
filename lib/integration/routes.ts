/**
 * Integration API path constants.
 *
 * These are BFF-relative paths — do NOT include the API_PROXY_PREFIX ("/api/backend")
 * or the backend-internal prefix ("/api/internal"). The BFF proxy in
 * app/api/backend/[...path]/route.ts automatically prepends /api/internal,
 * so callers pass these paths directly to apiFetch.
 *
 * Correct: apiFetch(INTEGRATIONS)                  → /api/backend/integrations
 *                                                  → proxied to /api/internal/integrations
 * Correct: apiFetch(connectPath("slack"))           → /api/backend/integrations/slack/connect
 * Correct: apiFetch(configPath("stripe"))           → /api/backend/integrations/stripe/config
 * Wrong:   apiFetch("/internal/integrations")       ← causes double-/internal 404
 */

/** Base path for GET /integrations — list all integration cards. */
export const INTEGRATIONS = "/integrations" as const;

/**
 * Path for POST /integrations/{kind}/connect.
 *
 * Initiates the connect or OAuth flow for the given integration kind.
 */
export function connectPath(kind: string): string {
  return `/integrations/${kind}/connect`;
}

/**
 * Path for POST /integrations/{kind}/disconnect.
 *
 * Revokes the workspace integration and stops event delivery.
 */
export function disconnectPath(kind: string): string {
  return `/integrations/${kind}/disconnect`;
}

/**
 * Path for GET and PATCH /integrations/{kind}/config.
 *
 * GET reads the current integration config (plan, channel_map, etc.).
 * PATCH updates config and/or channel_map (partial; only sent fields change).
 */
export function configPath(kind: string): string {
  return `/integrations/${kind}/config`;
}
