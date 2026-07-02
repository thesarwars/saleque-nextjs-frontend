/**
 * Unit tests for buildReportName() / formatDateRange() in lib/report/reportName.ts.
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/report/__tests__/reportName.test.ts
 *
 * Verifies the "Human-readable" auto-name format mirrors the backend generator
 * character-for-character (workspace vs private, all date-range cases, kind
 * labels, 256-char truncation, and yield-to-typed-name is a page concern).
 */

import { buildReportName, formatDateRange } from "@/lib/report/reportName";

let passed = 0;
let failed = 0;

function eq(actual: string, expected: string, label: string): void {
  if (actual === expected) {
    passed++;
  } else {
    failed++;
    console.error(`FAIL: ${label}\n  expected: ${JSON.stringify(expected)}\n  actual:   ${JSON.stringify(actual)}`);
  }
}

// ── date-range formatting ─────────────────────────────────────────────────────
eq(formatDateRange(null, null), "All time", "no dates → All time");
eq(formatDateRange(undefined, undefined), "All time", "undefined dates → All time");
eq(formatDateRange("2026-06-01", null), "From Jun 1, 2026", "from only");
eq(formatDateRange(null, "2026-06-30"), "Through Jun 30, 2026", "to only");
eq(formatDateRange("2026-06-01", "2026-06-30"), "Jun 1–30, 2026", "same year & month");
eq(formatDateRange("2026-06-01", "2026-07-15"), "Jun 1 – Jul 15, 2026", "same year, diff month");
eq(formatDateRange("2025-12-01", "2026-01-15"), "Dec 1, 2025 – Jan 15, 2026", "cross year");
eq(formatDateRange("bad", "2026-01-15"), "Through Jan 15, 2026", "malformed from ignored");

// ── workspace-visible names ───────────────────────────────────────────────────
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "deal", dateFrom: "2026-06-01", dateTo: "2026-06-30", visibility: "workspace" }),
  "Acme Sales — Deals (Jun 1–30, 2026)".replace("Deals", "Deal"),
  "workspace deal (singular kind label)",
);
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "task", dateFrom: null, dateTo: null, visibility: "workspace" }),
  "Acme Sales — Task (All time)",
  "workspace task no dates",
);
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "lead", dateFrom: "2026-06-01", dateTo: "2026-07-15", visibility: "workspace" }),
  "Acme Sales — Lead (Jun 1 – Jul 15, 2026)",
  "workspace lead cross-month",
);
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "activity", dateFrom: "2025-12-01", dateTo: "2026-01-15", visibility: "workspace" }),
  "Acme Sales — Activity (Dec 1, 2025 – Jan 15, 2026)",
  "workspace activity cross-year",
);

// ── private names — append user ───────────────────────────────────────────────
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "deal", dateFrom: "2026-06-01", dateTo: "2026-06-30", visibility: "private", userName: "Sarwar Alam" }),
  "Acme Sales — Deal (Jun 1–30, 2026) · Sarwar Alam",
  "private deal appends user name",
);
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "deal", dateFrom: null, dateTo: null, visibility: "private", userName: "" }),
  "Acme Sales — Deal (All time)",
  "private with blank user name → no dot",
);

// ── fallbacks / truncation ────────────────────────────────────────────────────
eq(
  buildReportName({ workspaceName: "   ", kind: "deal", visibility: "workspace" }),
  "Workspace — Deal (All time)",
  "blank workspace falls back to 'Workspace'",
);
const longWs = "W".repeat(300);
const longName = buildReportName({ workspaceName: longWs, kind: "deal", visibility: "workspace" });
if (longName.length === 256) { passed++; } else { failed++; console.error(`FAIL: truncation → got length ${longName.length}`); }

console.log(`\nreportName.test.ts: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
