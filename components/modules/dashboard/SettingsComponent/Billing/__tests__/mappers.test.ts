/**
 * Unit tests for the Billing view-model mappers (STORY-058).
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx components/modules/dashboard/SettingsComponent/Billing/__tests__/mappers.test.ts
 *
 * Coverage:
 *  - mapPlan: free / active / will-cancel / canceled / expired statuses,
 *    cycle "yearly"/null, price_cents formatting, current_period_end
 *    formatting + null -> "—"
 *  - mapInvoiceStatus: paid / open / draft / void / uncollectible / refunded /
 *    unknown -> the card's limited status vocabulary
 *  - mapMethods: brand/last4 -> masked cardNumber, is_primary -> isPrimary,
 *    empty last4 (non-card methods, e.g. Stripe Link) -> friendly label +
 *    isCard false
 *  - mapInvoices: amount_cents -> amount, pdf_url passthrough,
 *    description null -> ""
 *  - mapCredits: snake_case -> camelCase field mapping, auto_recharge_enabled
 *    true/false -> isAutoRechargeEnabled
 */

import type {
  BillingMethod as ApiBillingMethod,
  CreditSummary as ApiCreditSummary,
  Invoice as ApiInvoice,
  PlanSummary as ApiPlanSummary,
} from "@/lib/billing/types";
import {
  mapCredits,
  mapInvoiceStatus,
  mapInvoices,
  mapMethods,
  mapPlan,
} from "@/components/modules/dashboard/SettingsComponent/Billing/mappers";

// ─── Minimal assertion helpers ────────────────────────────────────────────────

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string): void {
  if (condition) {
    passed++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    console.error(`  FAIL  ${label}`);
  }
}

function assertEq<T>(a: T, b: T, label: string): void {
  assert(
    a === b,
    `${label} (expected ${JSON.stringify(b)}, got ${JSON.stringify(a)})`
  );
}

// ─── Fixtures ─────────────────────────────────────────────────────────────────

function makePlan(overrides: Partial<ApiPlanSummary> = {}): ApiPlanSummary {
  return {
    plan_id: "gold",
    name: "Gold",
    price_cents: 9999,
    currency: "usd",
    cycle: "monthly",
    status: "active",
    current_period_end: "2025-09-25T12:00:00Z",
    cancel_at_period_end: false,
    trial_end: null,
    ...overrides,
  };
}

// ─── mapPlan ──────────────────────────────────────────────────────────────────

console.log("\nmapPlan\n");

{
  const plan = mapPlan(
    makePlan({ status: "free", cancel_at_period_end: false })
  );
  assertEq(plan.isFree, true, "free: isFree true");
  assertEq(plan.status, "active", "free: status active (no cancel button implied)");
}

{
  const plan = mapPlan(
    makePlan({ status: "active", cancel_at_period_end: false })
  );
  assertEq(plan.status, "active", "active: status active");
  assertEq(plan.isFree, false, "active: isFree false");
}

{
  const plan = mapPlan(
    makePlan({ status: "active", cancel_at_period_end: true })
  );
  assertEq(plan.status, "canceled", "will-cancel: status canceled");
}

{
  const plan = mapPlan(
    makePlan({ status: "canceled", cancel_at_period_end: false })
  );
  assertEq(plan.status, "canceled", "canceled: status canceled");
}

{
  const plan = mapPlan(
    makePlan({ status: "expired", cancel_at_period_end: false })
  );
  assertEq(plan.status, "canceled", "expired: status canceled");
}

{
  const plan = mapPlan(makePlan({ cycle: "yearly" }));
  assertEq(plan.cycle, "Yearly", "cycle 'yearly' -> 'Yearly'");
}

{
  const plan = mapPlan(makePlan({ cycle: null }));
  assertEq(plan.cycle, "Monthly", "cycle null -> 'Monthly'");
}

{
  const plan = mapPlan(makePlan({ price_cents: 9999 }));
  assertEq(plan.price, "99.99", "price_cents 9999 -> '99.99'");
}

{
  const plan = mapPlan(makePlan({ price_cents: 0 }));
  assertEq(plan.price, "0.00", "price_cents 0 -> '0.00'");
}

{
  const plan = mapPlan(
    makePlan({ current_period_end: "2025-09-25T12:00:00Z" })
  );
  assertEq(
    plan.nextBilling,
    "Sep 25, 2025",
    "current_period_end formatted -> 'Sep 25, 2025'"
  );
}

{
  const plan = mapPlan(makePlan({ current_period_end: null }));
  assertEq(plan.nextBilling, "—", "current_period_end null -> '—'");
}

// ─── mapInvoiceStatus ─────────────────────────────────────────────────────────

console.log("\nmapInvoiceStatus\n");

{
  assertEq(mapInvoiceStatus("paid"), "Paid", "paid -> Paid");
  assertEq(mapInvoiceStatus("open"), "Scheduled", "open -> Scheduled");
  assertEq(mapInvoiceStatus("draft"), "Scheduled", "draft -> Scheduled");
  assertEq(mapInvoiceStatus("void"), "Failed", "void -> Failed");
  assertEq(
    mapInvoiceStatus("uncollectible"),
    "Failed",
    "uncollectible -> Failed"
  );
  assertEq(mapInvoiceStatus("refunded"), "Refunded", "refunded -> Refunded");
  assertEq(
    mapInvoiceStatus("something-unknown"),
    "Scheduled",
    "unknown -> Scheduled"
  );
}

// ─── mapMethods ───────────────────────────────────────────────────────────────

console.log("\nmapMethods\n");

{
  const methods: ApiBillingMethod[] = [
    {
      id: "pm_1",
      brand: "visa",
      last4: "4758",
      exp_month: 12,
      exp_year: 2030,
      is_primary: true,
    },
    {
      id: "pm_2",
      brand: "mastercard",
      last4: "4242",
      exp_month: 1,
      exp_year: 2031,
      is_primary: false,
    },
  ];
  const [primary, secondary] = mapMethods(methods);
  assertEq(
    primary.cardNumber,
    "**** **** 4758",
    "brand/last4 -> masked cardNumber"
  );
  assertEq(primary.isPrimary, true, "is_primary true -> isPrimary true");
  assertEq(secondary.isPrimary, false, "is_primary false -> isPrimary false");
  assertEq(primary.type, "visa", "brand passthrough");
  assertEq(primary.isCard, true, "card method: isCard true");
}

{
  const methods: ApiBillingMethod[] = [
    {
      id: "pm_link",
      brand: "link",
      last4: "",
      exp_month: 0,
      exp_year: 0,
      is_primary: false,
    },
  ];
  const [link] = mapMethods(methods);
  assertEq(link.isCard, false, "Link method: isCard false");
  assertEq(link.cardNumber, "Link", "Link method: cardNumber 'Link'");
  assertEq(link.type, "link", "Link method: type passthrough");
}

// ─── mapInvoices ──────────────────────────────────────────────────────────────

console.log("\nmapInvoices\n");

{
  const invoices: ApiInvoice[] = [
    {
      id: "inv_1",
      invoice_number: "INV-001",
      description: null,
      amount_cents: 12000,
      currency: "usd",
      status: "paid",
      issued_at: "2025-09-25T12:00:00Z",
      paid_at: "2025-09-25T12:00:00Z",
      pdf_url: "https://stripe.example.com/invoice.pdf",
    },
  ];
  const [mapped] = mapInvoices(invoices);
  assertEq(mapped.amount, 120, "amount_cents 12000 -> amount 120");
  assertEq(
    mapped.pdfUrl,
    "https://stripe.example.com/invoice.pdf",
    "pdf_url passthrough"
  );
  assertEq(mapped.description, "", "description null -> ''");
  assertEq(mapped.status, "Paid", "status mapped via mapInvoiceStatus");
}

// ─── mapCredits ───────────────────────────────────────────────────────────────

console.log("\nmapCredits\n");

function makeCredits(overrides: Partial<ApiCreditSummary> = {}): ApiCreditSummary {
  return {
    monthly_free_total: 200,
    monthly_free_used: 50,
    additional_credits_total: 500,
    additional_credits_used: 120,
    auto_recharge_enabled: false,
    auto_recharge_pack_size: null,
    cycle_reset_at: "2025-10-01T00:00:00Z",
    ...overrides,
  };
}

{
  const credits = mapCredits(makeCredits());
  assertEq(credits.monthlyFreeUsed, 50, "monthly_free_used -> monthlyFreeUsed");
  assertEq(credits.monthlyFreeTotal, 200, "monthly_free_total -> monthlyFreeTotal");
  assertEq(
    credits.additionalCreditsUsed,
    120,
    "additional_credits_used -> additionalCreditsUsed"
  );
  assertEq(
    credits.additionalCreditsTotal,
    500,
    "additional_credits_total -> additionalCreditsTotal"
  );
}

{
  const credits = mapCredits(makeCredits({ auto_recharge_enabled: true }));
  assertEq(
    credits.isAutoRechargeEnabled,
    true,
    "auto_recharge_enabled true -> isAutoRechargeEnabled true"
  );
}

{
  const credits = mapCredits(makeCredits({ auto_recharge_enabled: false }));
  assertEq(
    credits.isAutoRechargeEnabled,
    false,
    "auto_recharge_enabled false -> isAutoRechargeEnabled false"
  );
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(
  `\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`
);
if (failed > 0) {
  process.exit(1);
}
