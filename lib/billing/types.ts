/**
 * Types for the Billing module (EPIC-15 / STORY-058).
 *
 * Mirrors `app/modules/subscription/schemas.py` exactly (snake_case, field for
 * field). Datetime fields are ISO-8601 strings over the wire.
 */

export type PlanId = "silver" | "gold";
export type BillingCycle = "monthly" | "yearly";

/**
 * The org's current plan (`PlanSummaryOut`).
 *
 * `status` is normally a `subscriptions.status` DB enum value (`trialing`,
 * `active`, `past_due`, `paused`, `canceled`, `expired`) but for an org with
 * no subscription it is the RESPONSE-ONLY sentinel `"free"`.
 * `cancel_at_period_end` is the real "will cancel" signal (distinct from an
 * already-ended `canceled`/`expired` status).
 */
export interface PlanSummary {
  plan_id: string;
  name: string;
  price_cents: number;
  currency: string;
  cycle: string | null;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  trial_end: string | null;
}

/** A saved card (`BillingMethodOut`). */
export interface BillingMethod {
  id: string;
  brand: string;
  last4: string;
  exp_month: number;
  exp_year: number;
  is_primary: boolean;
}

/** An invoice (`InvoiceOut`). */
export interface Invoice {
  id: string;
  invoice_number: string;
  description: string | null;
  amount_cents: number;
  currency: string;
  status: string;
  issued_at: string;
  paid_at: string | null;
  pdf_url: string | null;
}

/**
 * Credit summary (`CreditSummaryOut`, STORY-057). `GET /billing/summary` now
 * returns this populated (was always `null` before STORY-057 shipped).
 */
export interface CreditSummary {
  monthly_free_total: number;
  monthly_free_used: number;
  additional_credits_total: number;
  additional_credits_used: number;
  auto_recharge_enabled: boolean;
  auto_recharge_pack_size: number | null;
  cycle_reset_at: string;
}

/** Aggregate payload for GET /billing/summary (`BillingSummaryOut`). */
export interface BillingSummary {
  plan: PlanSummary;
  methods: BillingMethod[];
  invoices: Invoice[];
  credits: CreditSummary | null;
}

/** One purchasable plan/cycle combination (`PlanCatalogItemOut`). */
export interface PlanCatalogItem {
  plan_id: PlanId;
  name: string;
  cycle: BillingCycle;
  price_cents: number;
  currency: string;
}

/** GET /billing/plans payload (`PlanCatalogOut`). */
export interface PlanCatalog {
  plans: PlanCatalogItem[];
}

/** POST /billing/checkout/subscription request body (`CheckoutSubscriptionIn`). */
export interface CheckoutSubscriptionRequest {
  plan_id: PlanId;
  cycle: BillingCycle;
}

/** POST /billing/checkout/subscription response (`CheckoutUrlOut`). */
export interface CheckoutUrlResponse {
  url: string;
}

/** POST /billing/portal response (`PortalUrlOut`). */
export interface PortalUrlResponse {
  url: string;
}

/** One purchasable credit pack (`CreditPackOut`, STORY-057). */
export interface CreditPack {
  pack: number;
  credits: number;
  price_cents: number;
  currency: string;
}

/** GET /billing/credit-packs payload (`CreditPackCatalogOut`). */
export interface CreditPackCatalog {
  packs: CreditPack[];
}

/** PATCH /billing/credits/auto-recharge request body (`AutoRechargeIn`). */
export interface AutoRechargeRequest {
  enabled: boolean;
  pack_size?: number | null;
}

/** POST /billing/checkout/credits request body (`CheckoutCreditsIn`). */
export interface CreditCheckoutRequest {
  pack: number;
}
