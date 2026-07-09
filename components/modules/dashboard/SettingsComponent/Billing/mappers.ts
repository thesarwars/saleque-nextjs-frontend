/**
 * Maps the backend billing summary (`@/lib/billing/types`) onto the
 * presentational card view-models (`./types`). Pure functions — unit-tested in
 * `./__tests__/mappers.test.ts`.
 */

import type {
  BillingMethod as ApiBillingMethod,
  CreditSummary as ApiCreditSummary,
  Invoice as ApiInvoice,
  PlanSummary as ApiPlanSummary,
} from "@/lib/billing/types";
import type {
  TBillingMethod,
  TCreditBalance,
  TInvoice,
  TInvoiceStatus,
  TPlan,
} from "./types";

/** ISO-8601 → "Sep 25, 2025", or "—" when null/unparseable. */
export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Integer cents → "99.99". */
export function formatAmount(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function mapPlan(p: ApiPlanSummary): TPlan {
  const isFree = p.status === "free";
  // `cancel_at_period_end` is the real "will cancel" signal; `canceled`/
  // `expired` mean the subscription has already ended. All three should offer
  // Resume rather than Cancel.
  const willCancel =
    p.cancel_at_period_end || p.status === "canceled" || p.status === "expired";
  return {
    id: p.plan_id,
    name: p.name,
    price: formatAmount(p.price_cents),
    cycle: p.cycle === "yearly" ? "Yearly" : "Monthly",
    nextBilling: formatDate(p.current_period_end),
    status: willCancel ? "canceled" : "active",
    isFree,
  };
}

export function mapCredits(c: ApiCreditSummary): TCreditBalance {
  return {
    monthlyFreeUsed: c.monthly_free_used,
    monthlyFreeTotal: c.monthly_free_total,
    additionalCreditsUsed: c.additional_credits_used,
    additionalCreditsTotal: c.additional_credits_total,
    isAutoRechargeEnabled: c.auto_recharge_enabled,
  };
}

/** Uppercases the first letter, e.g. "link" -> "Link". */
function capitalize(s: string): string {
  return s.length ? s[0].toUpperCase() + s.slice(1) : s;
}

export function mapMethods(methods: ApiBillingMethod[]): TBillingMethod[] {
  return methods.map((m) => {
    const isCard = m.last4 !== "";
    return {
      id: m.id,
      type: m.brand,
      cardNumber: isCard
        ? `**** **** ${m.last4}`
        : m.brand
        ? capitalize(m.brand)
        : "Saved method",
      isCard,
      isPrimary: m.is_primary,
    };
  });
}

// Stripe invoice status → the card's limited status vocabulary.
const INVOICE_STATUS_MAP: Record<string, TInvoiceStatus> = {
  paid: "Paid",
  open: "Scheduled",
  draft: "Scheduled",
  void: "Failed",
  uncollectible: "Failed",
  refunded: "Refunded",
};

export function mapInvoiceStatus(status: string): TInvoiceStatus {
  return INVOICE_STATUS_MAP[status.toLowerCase()] ?? "Scheduled";
}

export function mapInvoices(invoices: ApiInvoice[]): TInvoice[] {
  return invoices.map((inv) => ({
    id: inv.id,
    date: formatDate(inv.issued_at),
    invoiceNumber: inv.invoice_number,
    description: inv.description ?? "",
    amount: Number(formatAmount(inv.amount_cents)),
    status: mapInvoiceStatus(inv.status),
    pdfUrl: inv.pdf_url,
  }));
}
