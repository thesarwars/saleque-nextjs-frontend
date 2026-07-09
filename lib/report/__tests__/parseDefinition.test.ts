/**
 * Unit tests for parseDefinition() in lib/report/api.ts (STORY-074 T6).
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/report/__tests__/parseDefinition.test.ts
 *
 * Only parseDefinition is tested here (the other api.ts exports do network I/O).
 *
 * Coverage:
 *  - Valid definitions parse & return correctly typed ReportDefinition
 *  - Invalid kind → throws AppApiError with code 'E_REPORT_DEFINITION', status 422
 *  - Dimension off-allowlist for kind → throws
 *  - Measure off-allowlist for kind → throws
 *  - Filter field off FILTER_FIELD_ALLOWLIST for kind → throws
 *  - Bad filter op → throws
 *  - date_period dimension present but period_bucket missing → throws
 *  - date_period + valid period_bucket → parses successfully
 *  - filters default to [] when omitted
 *  - date_from / date_to pass through as strings
 */

import { parseDefinition, AppApiError } from "@/lib/report/api";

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

/**
 * Execute fn(); expect it to throw an AppApiError with code 'E_REPORT_DEFINITION'
 * and status 422. Returns true if the expected error was thrown.
 */
function assertThrowsReportError(fn: () => unknown, label: string): void {
  let threw = false;
  let gotRightCode = false;
  let gotRightStatus = false;
  try {
    fn();
  } catch (err) {
    threw = true;
    if (err instanceof AppApiError) {
      gotRightCode = err.code === "E_REPORT_DEFINITION";
      gotRightStatus = err.status === 422;
    }
  }
  assert(threw, `${label} — throws`);
  assert(gotRightCode, `${label} — error.code === 'E_REPORT_DEFINITION'`);
  assert(gotRightStatus, `${label} — error.status === 422`);
}

// ─── Valid definitions ────────────────────────────────────────────────────────

console.log("\nValid definitions — parse correctly\n");

{
  const result = parseDefinition({
    kind: "deal",
    dimensions: ["owner"],
    measures: ["count"],
    filters: [],
  });
  assertEq(result.kind, "deal", "valid deal/owner/count → kind === 'deal'");
  assertEq(result.dimensions[0], "owner", "valid deal/owner/count → dimensions[0] === 'owner'");
  assertEq(result.measures[0], "count", "valid deal/owner/count → measures[0] === 'count'");
  assertEq(result.filters.length, 0, "valid deal/owner/count → filters empty");
}

{
  // Filters omitted → default to []
  const result = parseDefinition({
    kind: "lead",
    dimensions: ["status"],
    measures: ["count"],
  });
  assertEq(result.kind, "lead", "omitted filters → kind === 'lead'");
  assert(Array.isArray(result.filters), "omitted filters → filters is array");
  assertEq(result.filters.length, 0, "omitted filters → filters.length === 0");
}

{
  // date_period + valid period_bucket
  const result = parseDefinition({
    kind: "deal",
    dimensions: ["date_period"],
    measures: ["sum_amount"],
    filters: [],
    period_bucket: "month",
  });
  assertEq(result.period_bucket, "month", "date_period + period_bucket='month' → parses period_bucket");
  assertEq(result.dimensions[0], "date_period", "date_period dimension preserved");
}

{
  // Multiple dimensions and measures with valid filters
  const result = parseDefinition({
    kind: "deal",
    dimensions: ["owner", "stage"],
    measures: ["count", "sum_amount"],
    filters: [
      { field: "owner_user_id", op: "eq", value: "user-1" },
      { field: "pipeline_id", op: "in", value: ["p1", "p2"] },
    ],
  });
  assertEq(result.dimensions.length, 2, "deal 2 dims → dimensions.length === 2");
  assertEq(result.measures.length, 2, "deal 2 measures → measures.length === 2");
  assertEq(result.filters.length, 2, "2 valid filters → filters.length === 2");
  assertEq(result.filters[0].field, "owner_user_id", "first filter field passthrough");
  assertEq(result.filters[0].op, "eq", "first filter op passthrough");
}

{
  // date_from / date_to pass through
  const result = parseDefinition({
    kind: "activity",
    dimensions: ["kind"],
    measures: ["count"],
    filters: [],
    date_from: "2026-01-01",
    date_to: "2026-06-30",
  });
  assertEq(result.date_from, "2026-01-01", "date_from passes through");
  assertEq(result.date_to, "2026-06-30", "date_to passes through");
}

{
  // activity with actor_user_id filter (not owner_user_id)
  const result = parseDefinition({
    kind: "activity",
    dimensions: ["owner"],
    measures: ["count"],
    filters: [
      { field: "actor_user_id", op: "neq", value: "user-99" },
    ],
  });
  assertEq(result.filters[0].field, "actor_user_id", "activity actor_user_id filter accepted");
}

{
  // task with stage_id filter (status NOT a valid filter field for task)
  const result = parseDefinition({
    kind: "task",
    dimensions: ["owner"],
    measures: ["count"],
    filters: [
      { field: "stage_id", op: "eq", value: "stage-1" },
    ],
  });
  assertEq(result.filters[0].field, "stage_id", "task stage_id filter accepted");
}

// ─── Invalid kind ─────────────────────────────────────────────────────────────

console.log("\nInvalid kind\n");

assertThrowsReportError(
  () => parseDefinition({ kind: "contact", dimensions: [], measures: ["count"] }),
  "kind='contact' (not in VALID_KINDS)",
);

assertThrowsReportError(
  () => parseDefinition({ kind: undefined, dimensions: [], measures: ["count"] }),
  "kind=undefined",
);

assertThrowsReportError(
  () => parseDefinition({ kind: "", dimensions: [], measures: ["count"] }),
  "kind='' (empty string)",
);

// ─── Dimension off-allowlist for kind ─────────────────────────────────────────

console.log("\nDimension off-allowlist\n");

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "lead",
      dimensions: ["stage"],   // stage not in lead dimensions
      measures: ["count"],
      filters: [],
    }),
  "lead/stage dim (stage not in lead allowlist)",
);

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "activity",
      dimensions: ["status"],  // status not in activity dimensions
      measures: ["count"],
      filters: [],
    }),
  "activity/status dim (status not in activity allowlist)",
);

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "task",
      dimensions: ["source"],  // source not in task dimensions
      measures: ["count"],
      filters: [],
    }),
  "task/source dim (source not in task allowlist)",
);

// ─── Measure off-allowlist for kind ───────────────────────────────────────────

console.log("\nMeasure off-allowlist\n");

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "lead",
      dimensions: [],
      measures: ["sum_amount"],  // only count allowed for lead
      filters: [],
    }),
  "lead/sum_amount measure (not in lead allowlist)",
);

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "activity",
      dimensions: [],
      measures: ["avg_cycle_time"],  // only count for activity
      filters: [],
    }),
  "activity/avg_cycle_time measure (not in activity allowlist)",
);

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "task",
      dimensions: [],
      measures: ["avg_amount"],  // avg_amount not in task allowlist
      filters: [],
    }),
  "task/avg_amount measure (not in task allowlist)",
);

// ─── Filter field off FILTER_FIELD_ALLOWLIST ───────────────────────────────────

console.log("\nFilter field off FILTER_FIELD_ALLOWLIST\n");

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "task",
      dimensions: [],
      measures: ["count"],
      filters: [{ field: "status", op: "eq", value: "open" }],  // task has no status filter field
    }),
  "task filter field='status' (status NOT in task FILTER_FIELD_ALLOWLIST)",
);

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "activity",
      dimensions: [],
      measures: ["count"],
      filters: [{ field: "owner_user_id", op: "eq", value: "u1" }],  // activity uses actor_user_id
    }),
  "activity filter field='owner_user_id' (must be actor_user_id)",
);

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "deal",
      dimensions: [],
      measures: ["count"],
      filters: [{ field: "actor_user_id", op: "eq", value: "u1" }],  // deal uses owner_user_id
    }),
  "deal filter field='actor_user_id' (not in deal filter allowlist)",
);

// ─── Bad filter op ────────────────────────────────────────────────────────────

console.log("\nBad filter op\n");

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "deal",
      dimensions: [],
      measures: ["count"],
      filters: [{ field: "owner_user_id", op: "like", value: "%" }],  // 'like' not a valid op
    }),
  "filter op='like' (not in FILTER_OPS)",
);

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "deal",
      dimensions: [],
      measures: ["count"],
      filters: [{ field: "owner_user_id", op: "between", value: [1, 2] }],
    }),
  "filter op='between' (not in FILTER_OPS)",
);

// ─── date_period present but period_bucket missing ────────────────────────────

console.log("\ndate_period without period_bucket\n");

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "deal",
      dimensions: ["date_period"],
      measures: ["count"],
      filters: [],
      // period_bucket intentionally omitted
    }),
  "date_period dim but no period_bucket → throws",
);

assertThrowsReportError(
  () =>
    parseDefinition({
      kind: "lead",
      dimensions: ["owner", "date_period"],
      measures: ["count"],
      filters: [],
    }),
  "lead/date_period dim without period_bucket → throws",
);

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(`\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
