/**
 * Presentational view-model types for the Billing cards (STORY-058).
 *
 * These are the display shapes the card components render. `BillingComponent`
 * builds them from the backend billing summary (see `@/lib/billing/types`)
 * via `./mappers`. Kept separate from the API types so the cards stay purely
 * presentational (formatted strings, no cents/ISO handling).
 */

export type TPlanStatus = "active" | "canceled" | "expired";

export type TPlan = {
  id: string;
  name: string;
  /** Formatted amount without a currency symbol, e.g. "99.99". */
  price: string;
  cycle: "Monthly" | "Yearly";
  /** Formatted date or "—". */
  nextBilling: string;
  status: TPlanStatus;
  /** Free / no active subscription — hides the Cancel/Resume CTA. */
  isFree: boolean;
};

export type TCreditBalance = {
  monthlyFreeUsed: number;
  monthlyFreeTotal: number;
  additionalCreditsUsed: number;
  additionalCreditsTotal: number;
  isAutoRechargeEnabled: boolean;
};

export type TBillingMethod = {
  id: string;
  /** Stripe card brand, e.g. "visa", "mastercard", or "link" for non-card methods. */
  type: string;
  /** Masked card number, e.g. "**** **** 4758", or a friendly label for non-card methods. */
  cardNumber: string;
  /** False for non-card methods (e.g. Stripe Link), which have no `last4`. */
  isCard: boolean;
  isPrimary: boolean;
};

export type TInvoiceStatus = "Scheduled" | "Paid" | "Failed" | "Refunded";

export type TInvoice = {
  id: string;
  date: string;
  invoiceNumber: string;
  description: string;
  amount: number;
  status: TInvoiceStatus;
  /** Hosted PDF link, or null when Stripe has not produced one yet. */
  pdfUrl: string | null;
};
