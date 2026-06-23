/**
 * Unit tests for lib/analytics/chartHelpers.ts (T16).
 *
 * Self-contained — no external test-runner required. Run with:
 *   node --import tsx/esm lib/analytics/__tests__/chartHelpers.test.ts
 *
 * Coverage:
 *  - mapRevenueSeriesPoints: amountCents → dollars, date label formatting
 *  - isAllZero: all-zero detection, populated data, mixed data
 *  - mapLeadsForPie: count→value mapping, zero-count items filtered out
 *  - mapDealsForBar: field mapping, zero-count stages preserved
 *  - resolveActorLabel: fullName → email → "System" priority
 *  - formatActivityKind: snake_case → Title Case, with/without subject
 *  - formatActivityTime: relative time buckets and edge cases
 */

import {
  mapRevenueSeriesPoints,
  isAllZero,
  mapLeadsForPie,
  mapDealsForBar,
  resolveActorLabel,
  formatActivityKind,
  formatActivityTime,
} from "@/lib/analytics/chartHelpers";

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

function assertEq<T>(a: T, b: T, label: string): void {
  assert(a === b, `${label} (expected ${JSON.stringify(b)}, got ${JSON.stringify(a)})`);
}

// ─── mapRevenueSeriesPoints ───────────────────────────────────────────────────

console.log("\nmapRevenueSeriesPoints\n");

{
  const rows = mapRevenueSeriesPoints([]);
  assertEq(rows.length, 0, "empty input → empty output");
}

{
  const rows = mapRevenueSeriesPoints([
    { date: "2026-06-01", amountCents: 100000 },
    { date: "2026-06-15", amountCents: 250050 },
  ]);
  assertEq(rows.length, 2, "two points → two rows");
  assertEq(rows[0].revenue, 1000, "amountCents 100000 → revenue 1000 (÷100)");
  assertEq(rows[1].revenue, 2500.5, "amountCents 250050 → revenue 2500.50 (÷100)");
  assert(rows[0].label.length > 0, "label is non-empty string");
  assert(rows[1].label.length > 0, "second label is non-empty string");
}

{
  // Zero-cents point
  const rows = mapRevenueSeriesPoints([{ date: "2026-06-01", amountCents: 0 }]);
  assertEq(rows[0].revenue, 0, "zero amountCents → revenue 0");
}

// ─── isAllZero ────────────────────────────────────────────────────────────────

console.log("\nisAllZero\n");

{
  assert(isAllZero([]), "empty array → true (vacuously all-zero)");
}

{
  const rows = mapRevenueSeriesPoints([
    { date: "2026-06-01", amountCents: 0 },
    { date: "2026-06-02", amountCents: 0 },
  ]);
  assert(isAllZero(rows), "all zero amountCents → true");
}

{
  const rows = mapRevenueSeriesPoints([
    { date: "2026-06-01", amountCents: 0 },
    { date: "2026-06-02", amountCents: 100 },
  ]);
  assert(!isAllZero(rows), "mixed: one non-zero → false");
}

{
  const rows = mapRevenueSeriesPoints([
    { date: "2026-06-01", amountCents: 500 },
    { date: "2026-06-02", amountCents: 1000 },
  ]);
  assert(!isAllZero(rows), "all non-zero → false");
}

// ─── mapLeadsForPie ───────────────────────────────────────────────────────────

console.log("\nmapLeadsForPie\n");

{
  const slices = mapLeadsForPie([]);
  assertEq(slices.length, 0, "empty input → empty slices");
}

{
  const slices = mapLeadsForPie([
    { source: "Website", count: 45 },
    { source: "Unknown", count: 3 },
    { source: "Organic Search", count: 12 },
  ]);
  assertEq(slices.length, 3, "three non-zero sources → three slices");
  assertEq(slices[0].name, "Website", "first slice name = Website");
  assertEq(slices[0].value, 45, "first slice value = 45");
  assertEq(slices[1].name, "Unknown", "'Unknown' source passes through as slice name");
  assertEq(slices[2].name, "Organic Search", "third slice name = Organic Search");
}

{
  // Zero-count items should be filtered out
  const slices = mapLeadsForPie([
    { source: "Website", count: 10 },
    { source: "Raffle", count: 0 },
    { source: "Social Media", count: 5 },
  ]);
  assertEq(slices.length, 2, "zero-count source filtered out");
  assertEq(slices[0].name, "Website", "Website remains");
  assertEq(slices[1].name, "Social Media", "Social Media remains");
}

{
  // All zero → empty (no broken pie)
  const slices = mapLeadsForPie([
    { source: "Website", count: 0 },
    { source: "Raffle", count: 0 },
  ]);
  assertEq(slices.length, 0, "all-zero sources → empty slices");
}

// ─── mapDealsForBar ───────────────────────────────────────────────────────────

console.log("\nmapDealsForBar\n");

{
  const rows = mapDealsForBar([]);
  assertEq(rows.length, 0, "empty input → empty rows");
}

{
  const rows = mapDealsForBar([
    { stageId: "stage-1", label: "Qualified", count: 7 },
    { stageId: "stage-2", label: "Won", count: 0 },
  ]);
  assertEq(rows.length, 2, "zero-count stages are preserved (live snapshot)");
  assertEq(rows[0].stageId, "stage-1", "stageId maps through");
  assertEq(rows[0].label, "Qualified", "label maps through");
  assertEq(rows[0].deals, 7, "count → deals");
  assertEq(rows[1].deals, 0, "zero-count stage preserved with deals=0");
}

// ─── resolveActorLabel ────────────────────────────────────────────────────────

console.log("\nresolveActorLabel\n");

{
  assertEq(resolveActorLabel(null), "System", "null actor → System");
  assertEq(resolveActorLabel(undefined), "System", "undefined actor → System");
}

{
  const actor = { id: "u1", fullName: "Alice Doe", email: "alice@example.com" };
  assertEq(resolveActorLabel(actor), "Alice Doe", "fullName takes priority over email");
}

{
  const actor = { id: "u1", fullName: null, email: "alice@example.com" };
  assertEq(resolveActorLabel(actor), "alice@example.com", "null fullName falls back to email");
}

{
  const actor = { id: "u1", fullName: null, email: null };
  assertEq(resolveActorLabel(actor), "System", "null fullName + null email → System");
}

// ─── formatActivityKind ───────────────────────────────────────────────────────

console.log("\nformatActivityKind\n");

{
  assertEq(formatActivityKind("note", null), "Note", "snake_case kind, no subject → Title Case");
  assertEq(formatActivityKind("deal_won", null), "Deal Won", "deal_won → Deal Won");
  assertEq(
    formatActivityKind("email", "Follow up"),
    "Email: Follow up",
    "kind + subject → 'Kind: Subject'"
  );
  assertEq(
    formatActivityKind("meeting_completed", "Intro call"),
    "Meeting Completed: Intro call",
    "snake_case kind + subject"
  );
  assertEq(
    formatActivityKind("lead-created", null),
    "Lead Created",
    "kebab-case kind → Title Case"
  );
}

// ─── formatActivityTime ───────────────────────────────────────────────────────

console.log("\nformatActivityTime\n");

{
  // "just now" — 30 seconds ago
  const thirtySecondsAgo = new Date(Date.now() - 30_000).toISOString();
  assertEq(formatActivityTime(thirtySecondsAgo), "just now", "< 60s → just now");
}

{
  // minutes
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60_000).toISOString();
  assertEq(formatActivityTime(fiveMinutesAgo), "5m ago", "5 minutes ago → 5m ago");
}

{
  // hours
  const twoHoursAgo = new Date(Date.now() - 2 * 3_600_000).toISOString();
  assertEq(formatActivityTime(twoHoursAgo), "2h ago", "2 hours ago → 2h ago");
}

{
  // days
  const threeDaysAgo = new Date(Date.now() - 3 * 86_400_000).toISOString();
  assertEq(formatActivityTime(threeDaysAgo), "3d ago", "3 days ago → 3d ago");
}

{
  // older than 30 days — returns a formatted date string (not relative)
  const fortyDaysAgo = new Date(Date.now() - 40 * 86_400_000).toISOString();
  const result = formatActivityTime(fortyDaysAgo);
  assert(result.length > 0, "40 days ago → non-empty formatted date");
  assert(!result.includes("ago"), "40 days ago → does not contain 'ago'");
}

{
  // Invalid date falls back to raw string
  const result = formatActivityTime("not-a-date");
  assertEq(result, "not-a-date", "invalid ISO string → returns raw string");
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(`\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
