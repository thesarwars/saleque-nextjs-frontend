/**
 * Billing API path constants (EPIC-15 / STORY-058).
 *
 * These are BFF-relative paths — do NOT include the API_PROXY_PREFIX
 * ("/api/backend") or the backend-internal prefix ("/api/internal"). The BFF
 * proxy in app/api/backend/[...path]/route.ts automatically prepends
 * /api/internal, so callers pass these paths directly to apiFetch (mirrors
 * lib/calendar/routes.ts).
 *
 * Correct: apiFetch(BILLING_SUMMARY)  → /api/backend/billing/summary
 *                                     → proxied to /api/internal/billing/summary
 * Wrong:   apiFetch("/internal/billing/summary")  ← causes double-/internal 404
 */

/** Path for GET /billing/summary — aggregate plan/methods/invoices/credits. */
export const BILLING_SUMMARY = "/billing/summary" as const;

/** Path for GET /billing/plans — the available plan catalog for the Upgrade dialog. */
export const BILLING_PLANS = "/billing/plans" as const;

/** Path for POST /billing/checkout/subscription — start/change a paid plan. */
export const BILLING_CHECKOUT_SUBSCRIPTION = "/billing/checkout/subscription" as const;

/** Path for POST /billing/portal — open the Stripe billing portal. */
export const BILLING_PORTAL = "/billing/portal" as const;
