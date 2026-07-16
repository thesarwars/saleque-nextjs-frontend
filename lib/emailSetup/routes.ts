/**
 * Email Account (SMTP + IMAP) setup API path constants.
 *
 * These are BFF-relative paths — do NOT include the API_PROXY_PREFIX ("/api/backend")
 * or the backend-internal prefix ("/api/internal"). The BFF proxy in
 * app/api/backend/[...path]/route.ts automatically prepends /api/internal,
 * so callers pass these paths directly to apiFetch (mirrors lib/calendar/routes.ts).
 *
 * Correct: apiFetch(EMAIL_SETUP)       → /api/backend/email-setup
 *                                      → proxied to /api/internal/email-setup
 * Wrong:   apiFetch("/internal/email-setup")  ← causes double-/internal 404
 */

/** Path for GET/PUT/PATCH/DELETE /email-setup — the caller's own email account setup. */
export const EMAIL_SETUP = "/email-setup" as const;

/** Path for POST /email-setup/test — test the SMTP/IMAP connection without saving. */
export const EMAIL_SETUP_TEST = "/email-setup/test" as const;
