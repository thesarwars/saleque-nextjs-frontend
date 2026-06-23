/**
 * Unit tests for lib/analytics/kpiHelpers.ts
 *
 * Self-contained — no external test-runner required. Run with:
 *   node --import tsx/esm lib/analytics/__tests__/kpiHelpers.test.ts
 *
 * Coverage:
 *  - formatCents: raw-cents → formatted currency string, zero, negative
 *  - buildCountTrend: positive, zero, negative delta sign
 *  - buildRevenueTrend: positive and negative, correct sign
 *  - buildRateTrend: positive and negative delta points
 *  - formatRate: number → percentage string
 *  - rangeToParams: "today" → custom + from=to=today; standard presets pass
 *    range through unchanged; "custom" fills provided from/to dates.
 *  - KPI isPositive derivation: delta >= 0 is positive, delta < 0 is negative
 *  - Empty / all-zero payload: formatCents(0) and formatRate(0) do not crash
 */

import {
  formatCents,
  buildCountTrend,
  buildRevenueTrend,
  buildRateTrend,
  formatRate,
  rangeToParams,
  todayIso,
} from "@/lib/analytics/kpiHelpers";

// ─── Minimal assertion helper ─────────────────────────────────────────────────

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

// ─── formatCents ─────────────────────────────────────────────────────────────

console.log("\nformatCents\n");

{
  const result = formatCents(4250000, "USD");
  // Intl.NumberFormat with currency "USD" will produce "$42,500.00"
  assert(result.includes("42,500"), `formatCents(4250000, USD) includes 42,500 — got: ${result}`);
  assert(result.startsWith("$"), `formatCents(4250000, USD) starts with $ — got: ${result}`);
}

{
  // Zero cents → $0.00
  const result = formatCents(0, "USD");
  assert(result.includes("0"), `formatCents(0, USD) includes 0 — got: ${result}`);
}

{
  // Negative cents (e.g. revenue decrease in an edge case)
  const result = formatCents(-5000, "USD");
  assert(result.includes("50"), `formatCents(-5000, USD) includes 50 — got: ${result}`);
}

{
  // EUR currency
  const result = formatCents(100000, "EUR");
  assert(result.includes("1,000"), `formatCents(100000, EUR) includes 1,000 — got: ${result}`);
}

// ─── buildCountTrend ─────────────────────────────────────────────────────────

console.log("\nbuildCountTrend\n");

{
  assert(buildCountTrend(3) === "+3 vs prev period", "positive delta shows + sign");
  assert(buildCountTrend(0) === "+0 vs prev period", "zero delta shows +0");
  assert(buildCountTrend(-5) === "-5 vs prev period", "negative delta shows - sign");
}

// ─── buildRevenueTrend ───────────────────────────────────────────────────────

console.log("\nbuildRevenueTrend\n");

{
  const positive = buildRevenueTrend(100000, "USD");
  assert(positive.startsWith("+"), `positive revenue trend starts with + — got: ${positive}`);
  assert(positive.includes("1,000"), `positive revenue trend includes formatted amount — got: ${positive}`);
}

{
  const negative = buildRevenueTrend(-50000, "USD");
  assert(negative.startsWith("-"), `negative revenue trend starts with - — got: ${negative}`);
  assert(negative.includes("500"), `negative revenue trend includes formatted amount — got: ${negative}`);
}

{
  const zero = buildRevenueTrend(0, "USD");
  assert(zero.startsWith("+"), `zero revenue trend starts with + — got: ${zero}`);
}

// ─── buildRateTrend ──────────────────────────────────────────────────────────

console.log("\nbuildRateTrend\n");

{
  assert(buildRateTrend(2.5) === "+2.5 pts vs prev period", "positive rate trend");
  assert(buildRateTrend(0) === "+0.0 pts vs prev period", "zero rate trend shows +");
  assert(buildRateTrend(-1.3) === "-1.3 pts vs prev period", "negative rate trend");
}

// ─── formatRate ──────────────────────────────────────────────────────────────

console.log("\nformatRate\n");

{
  assert(formatRate(24.5) === "24.5%", "24.5 → 24.5%");
  assert(formatRate(0) === "0.0%", "0 → 0.0%");
  assert(formatRate(100) === "100.0%", "100 → 100.0%");
}

// ─── rangeToParams ───────────────────────────────────────────────────────────

console.log("\nrangeToParams\n");

{
  // "today" is a synthetic UI value — maps to custom with from=to=today
  const params = rangeToParams("today");
  const today = todayIso();
  assert(params.range === "custom", `"today" maps to range="custom" — got: ${params.range}`);
  assert(params.from === today, `"today" maps from=today — got: ${params.from}`);
  assert(params.to === today, `"today" maps to=today — got: ${params.to}`);
}

{
  // Standard presets pass through unchanged
  for (const range of ["7d", "30d", "90d", "ytd", "year"] as const) {
    const params = rangeToParams(range);
    assert(params.range === range, `"${range}" passes through — got: ${params.range}`);
    assert(params.from === undefined, `"${range}" has no from param`);
    assert(params.to === undefined, `"${range}" has no to param`);
  }
}

{
  // "custom" with explicit from/to
  const params = rangeToParams("custom", "2026-01-01", "2026-03-31");
  assert(params.range === "custom", `explicit custom has range="custom"`);
  assert(params.from === "2026-01-01", `explicit custom has correct from`);
  assert(params.to === "2026-03-31", `explicit custom has correct to`);
}

{
  // "custom" without from/to falls back to today for both
  const params = rangeToParams("custom");
  const today = todayIso();
  assert(params.range === "custom", `custom without dates still range="custom"`);
  assert(params.from === today, `custom without from defaults to today`);
  assert(params.to === today, `custom without to defaults to today`);
}

// ─── isPositive derivation (delta >= 0) ──────────────────────────────────────

console.log("\nisPositive derivation\n");

{
  // Simulates the pattern used in page.tsx: (delta ?? 0) >= 0
  const cases: [number, boolean, string][] = [
    [10, true, "positive delta → isPositive=true"],
    [0, true, "zero delta → isPositive=true"],
    [-1, false, "negative delta → isPositive=false"],
    [-0.001, false, "small negative delta → isPositive=false"],
  ];
  for (const [delta, expected, label] of cases) {
    assert((delta >= 0) === expected, label);
  }
}

// ─── Empty / all-zero payload — no crash ─────────────────────────────────────

console.log("\nempty / zero payload graceful handling\n");

{
  // All KPIs zero — these must not throw
  try {
    const rv = formatCents(0, "USD");
    const rt = buildRevenueTrend(0, "USD");
    const cv = formatRate(0);
    const ct = buildRateTrend(0);
    const dv = buildCountTrend(0);
    assert(rv !== undefined, "formatCents(0) does not crash");
    assert(rt !== undefined, "buildRevenueTrend(0) does not crash");
    assert(cv !== undefined, "formatRate(0) does not crash");
    assert(ct !== undefined, "buildRateTrend(0) does not crash");
    assert(dv !== undefined, "buildCountTrend(0) does not crash");
  } catch (err) {
    failed++;
    console.error(`  FAIL  zero payload threw: ${String(err)}`);
  }
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(`\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
