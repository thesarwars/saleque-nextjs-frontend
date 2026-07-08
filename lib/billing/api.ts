import { API_PROXY_PREFIX } from "@/lib/api/config";
import { getClientAccessToken } from "@/lib/auth/userProfile";
import { getNewAccessToken } from "@/services/authServices";
import type {
  BillingSummary,
  CheckoutSubscriptionRequest,
  CheckoutUrlResponse,
  PlanCatalog,
  PortalUrlResponse,
} from "@/lib/billing/types";
import {
  BILLING_CHECKOUT_SUBSCRIPTION,
  BILLING_PLANS,
  BILLING_PORTAL,
  BILLING_SUMMARY,
} from "@/lib/billing/routes";

// ─── Typed API error (mirrors lib/calendar/api.ts exactly) ───────────────────

/** Thrown when any billing API call returns a non-2xx status. `code` mirrors
 * the backend error.code field. */
export class AppApiError extends Error {
  readonly code: string;
  readonly status: number;
  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "AppApiError";
    this.code = code;
    this.status = status;
  }
}

// ─── Internal fetch helpers (mirrors lib/calendar/api.ts exactly) ────────────

function authHeaders(): HeadersInit {
  const token = getClientAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function doFetch(path: string, options?: RequestInit): Promise<Response> {
  return fetch(`${API_PROXY_PREFIX}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(options?.headers ?? {}),
    },
  });
}

async function _retryOn401(
  path: string,
  options: RequestInit | undefined,
  res: Response
): Promise<Response> {
  if (res.status !== 401) return res;
  try {
    const newToken = await getNewAccessToken();
    if (newToken) {
      document.cookie = `accessToken=${encodeURIComponent(newToken)}; path=/; SameSite=Lax`;
      return await doFetch(path, options);
    }
  } catch {
    // fall through
  }
  return res;
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  let res = await doFetch(path, options);
  res = await _retryOn401(path, options, res);
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: { code?: string; message?: string };
      detail?: string | { message?: string };
    };
    const code = body?.error?.code ?? "E_UNKNOWN";
    const message =
      body?.error?.message ??
      (typeof body?.detail === "string" ? body.detail : body?.detail?.message) ??
      "Request failed";
    throw new AppApiError(message, code, res.status);
  }
  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

// ─── Billing API ─────────────────────────────────────────────────────────────

/** GET /billing/summary — the aggregate plan/methods/invoices/credits payload. */
export async function getBillingSummary(): Promise<BillingSummary> {
  return apiFetch<BillingSummary>(BILLING_SUMMARY);
}

/** GET /billing/plans — the available plan catalog for the Upgrade dialog. */
export async function getPlanCatalog(): Promise<PlanCatalog> {
  return apiFetch<PlanCatalog>(BILLING_PLANS);
}

/**
 * POST /billing/checkout/subscription — start/change a paid plan.
 *
 * On success, redirect the browser to `result.url`
 * (`window.location.href = result.url`) — the Stripe-hosted checkout page.
 */
export async function startSubscriptionCheckout(
  body: CheckoutSubscriptionRequest
): Promise<CheckoutUrlResponse> {
  return apiFetch<CheckoutUrlResponse>(BILLING_CHECKOUT_SUBSCRIPTION, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * POST /billing/portal — open the Stripe billing portal.
 *
 * On success, redirect the browser to `result.url`. The portal is where the
 * customer cancels/resumes, changes plan, and manages payment methods.
 */
export async function openBillingPortal(): Promise<PortalUrlResponse> {
  return apiFetch<PortalUrlResponse>(BILLING_PORTAL, { method: "POST" });
}
