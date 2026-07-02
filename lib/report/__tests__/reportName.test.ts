/**
 * Unit tests for buildReportName() / formatDateRange() in lib/report/reportName.ts.
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/report/__tests__/reportName.test.ts
 *
 * Verifies the "Human-readable" auto-name format mirrors the backend generator
 * (`app/modules/report/naming.py` / `tests/unit/modules/report/test_report_naming.py`)
 * character-for-character: PLURAL Title Case kind labels (workspace vs
 * private), every date-range case, the unknown-kind Title-Case+"s" fallback,
 * and 256-char truncation.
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

function ok(condition: boolean, label: string): void {
  if (condition) {
    passed++;
  } else {
    failed++;
    console.error(`FAIL: ${label}`);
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
ok(formatDateRange("2026-06-01", null).includes("Jun 1,"), "single-digit day has no leading zero");
ok(!formatDateRange("2026-06-01", null).includes("Jun 01,"), "single-digit day is not zero-padded");

// ── TestKindLabelAndSeparators — mirrors test_report_naming.py 1:1 ────────────
const _EN_DASH = "–";
const _EM_DASH = "—";
const _MIDDLE_DOT = "·";

{
  const name = buildReportName({
    workspaceName: "Acme Sales",
    kind: "deal",
    dateFrom: "2026-06-01",
    dateTo: "2026-06-30",
    visibility: "workspace",
    userName: "Sarwar Alam",
  });
  eq(name, "Acme Sales — Deals (Jun 1–30, 2026)", "test_workspace_visibility_deals_same_month");
  ok(name.includes(_EM_DASH), "test_workspace_visibility_deals_same_month: has em-dash");
  ok(name.includes(_EN_DASH), "test_workspace_visibility_deals_same_month: has en-dash");
  ok(!name.includes(_MIDDLE_DOT), "test_workspace_visibility_deals_same_month: no middle dot");
}

eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "deal", dateFrom: "2026-06-01", dateTo: "2026-06-30", visibility: "private", userName: "Sarwar Alam" }),
  "Acme Sales — Deals (Jun 1–30, 2026) · Sarwar Alam",
  "test_private_visibility_appends_owner_name",
);

eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "task", dateFrom: null, dateTo: null, visibility: "workspace", userName: "Sarwar Alam" }),
  "Acme Sales — Tasks (All time)",
  "test_no_dates_workspace_tasks",
);

ok(
  buildReportName({ workspaceName: "Acme Sales", kind: "lead", dateFrom: null, dateTo: null, visibility: "workspace", userName: "Sarwar Alam" }).includes("Leads"),
  "test_leads_kind_label",
);

ok(
  buildReportName({ workspaceName: "Acme Sales", kind: "activity", dateFrom: null, dateTo: null, visibility: "workspace", userName: "Sarwar Alam" }).includes("Activities"),
  "test_activity_kind_label",
);

ok(
  buildReportName({ workspaceName: "Acme Sales", kind: "deal", dateFrom: null, dateTo: null, visibility: "workspace", userName: "Sarwar Alam" }).includes("Deals"),
  "test_kind_accepts_raw_string_not_just_enum (deal)",
);

ok(
  buildReportName({ workspaceName: "Acme Sales", kind: "email_thread", dateFrom: null, dateTo: null, visibility: "workspace", userName: "Sarwar Alam" }).includes("Email Threads"),
  "test_unknown_kind_falls_back_to_title_case_plus_s",
);

ok(
  buildReportName({ workspaceName: "Acme Sales", kind: "invoice", dateFrom: null, dateTo: null, visibility: "workspace", userName: "Sarwar Alam" }).includes("Invoices"),
  "test_unknown_single_word_kind_gets_trailing_s",
);

// ── TestDateRangeFormatting (via buildReportName, mirrors backend) ───────────
ok(
  buildReportName({ workspaceName: "WS", kind: "deal", dateFrom: null, dateTo: null, visibility: "workspace", userName: "Owner" }).includes("(All time)"),
  "test_both_none_all_time",
);
ok(
  buildReportName({ workspaceName: "WS", kind: "deal", dateFrom: "2026-06-01", dateTo: null, visibility: "workspace", userName: "Owner" }).includes("(From Jun 1, 2026)"),
  "test_from_only",
);
ok(
  buildReportName({ workspaceName: "WS", kind: "deal", dateFrom: null, dateTo: "2026-06-30", visibility: "workspace", userName: "Owner" }).includes("(Through Jun 30, 2026)"),
  "test_to_only",
);
ok(
  buildReportName({ workspaceName: "WS", kind: "deal", dateFrom: "2026-06-01", dateTo: "2026-06-30", visibility: "workspace", userName: "Owner" }).includes("(Jun 1–30, 2026)"),
  "test_same_year_same_month",
);
ok(
  buildReportName({ workspaceName: "WS", kind: "deal", dateFrom: "2026-06-01", dateTo: "2026-07-15", visibility: "workspace", userName: "Owner" }).includes("(Jun 1 – Jul 15, 2026)"),
  "test_same_year_cross_month",
);
ok(
  buildReportName({ workspaceName: "WS", kind: "deal", dateFrom: "2025-12-01", dateTo: "2026-01-15", visibility: "workspace", userName: "Owner" }).includes("(Dec 1, 2025 – Jan 15, 2026)"),
  "test_cross_year",
);
{
  const name = buildReportName({ workspaceName: "WS", kind: "deal", dateFrom: "2026-06-01", dateTo: null, visibility: "workspace", userName: "Owner" });
  ok(name.includes("Jun 1,"), "test_single_digit_day_has_no_leading_zero: has 'Jun 1,'");
  ok(!name.includes("Jun 01,"), "test_single_digit_day_has_no_leading_zero: no 'Jun 01,'");
}

// ── TestTruncation ─────────────────────────────────────────────────────────
{
  const longWorkspaceName = "X".repeat(400);
  const name = buildReportName({ workspaceName: longWorkspaceName, kind: "deal", dateFrom: null, dateTo: null, visibility: "workspace", userName: "Owner" });
  ok(name.length === 256, "test_name_truncated_to_256_chars");
}
{
  const name = buildReportName({ workspaceName: "Acme", kind: "deal", dateFrom: null, dateTo: null, visibility: "workspace", userName: "Owner" });
  ok(name.length < 256, "test_short_name_not_truncated");
}
{
  const longWorkspaceName = "Y".repeat(400);
  const name = buildReportName({ workspaceName: longWorkspaceName, kind: "deal", dateFrom: null, dateTo: null, visibility: "private", userName: "A Very Long Owner Name Indeed" });
  ok(name.length === 256, "test_truncation_applies_after_owner_suffix");
}

// ── legacy FE-only vectors (workspace-visible names, plural labels) ──────────
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "deal", dateFrom: "2026-06-01", dateTo: "2026-06-30", visibility: "workspace" }),
  "Acme Sales — Deals (Jun 1–30, 2026)",
  "workspace deal (plural kind label)",
);
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "task", dateFrom: null, dateTo: null, visibility: "workspace" }),
  "Acme Sales — Tasks (All time)",
  "workspace task no dates",
);
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "lead", dateFrom: "2026-06-01", dateTo: "2026-07-15", visibility: "workspace" }),
  "Acme Sales — Leads (Jun 1 – Jul 15, 2026)",
  "workspace lead cross-month",
);
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "activity", dateFrom: "2025-12-01", dateTo: "2026-01-15", visibility: "workspace" }),
  "Acme Sales — Activities (Dec 1, 2025 – Jan 15, 2026)",
  "workspace activity cross-year",
);

// ── private names — append user ───────────────────────────────────────────────
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "deal", dateFrom: "2026-06-01", dateTo: "2026-06-30", visibility: "private", userName: "Sarwar Alam" }),
  "Acme Sales — Deals (Jun 1–30, 2026) · Sarwar Alam",
  "private deal appends user name",
);
eq(
  buildReportName({ workspaceName: "Acme Sales", kind: "deal", dateFrom: null, dateTo: null, visibility: "private", userName: "" }),
  "Acme Sales — Deals (All time)",
  "private with blank user name → no dot (FE-only defensive fallback, not backend-tested)",
);

// ── fallbacks / truncation ────────────────────────────────────────────────────
eq(
  buildReportName({ workspaceName: "   ", kind: "deal", visibility: "workspace" }),
  "Workspace — Deals (All time)",
  "blank workspace falls back to 'Workspace'",
);
const longWs = "W".repeat(300);
const longName = buildReportName({ workspaceName: longWs, kind: "deal", visibility: "workspace" });
ok(longName.length === 256, "truncation → 256 chars");

console.log(`\nreportName.test.ts: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
