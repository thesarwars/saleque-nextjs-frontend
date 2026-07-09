/**
 * Unit tests for lib/report/allowlist.ts (STORY-074 T6).
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/report/__tests__/allowlist.test.ts
 *
 * Coverage:
 *  - DIMENSION_ALLOWLIST: exact per-kind contents (drift matrix)
 *  - MEASURE_ALLOWLIST: exact per-kind contents (drift matrix)
 *  - FILTER_FIELD_ALLOWLIST: exact per-kind contents — critical, catches backend drift
 *  - dimensionsFor / measuresFor / filterFieldsFor: accessor equivalence
 *  - PERIOD_BUCKET_OPTIONS / FILTER_OPS: exact contents
 *  - requiresPeriodBucket: true with date_period, false without
 *  - isValidCombo: true for allowed combos, false for off-list dims/measures
 */

import {
  DIMENSION_ALLOWLIST,
  MEASURE_ALLOWLIST,
  FILTER_FIELD_ALLOWLIST,
  PERIOD_BUCKET_OPTIONS,
  FILTER_OPS,
  dimensionsFor,
  measuresFor,
  filterFieldsFor,
  isValidCombo,
  requiresPeriodBucket,
} from "@/lib/report/allowlist";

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
 * Order-insensitive deep-equal for string arrays.
 * Both arrays must have the same length and same unique members.
 */
function assertSameMembers(a: string[], b: string[], label: string): void {
  const sortedA = [...a].sort().join(",");
  const sortedB = [...b].sort().join(",");
  assert(
    sortedA === sortedB,
    `${label} (expected [${sortedB}], got [${sortedA}])`,
  );
}

// ─── DIMENSION_ALLOWLIST drift matrix ─────────────────────────────────────────

console.log("\nDIMENSION_ALLOWLIST — drift matrix\n");

{
  assertSameMembers(
    DIMENSION_ALLOWLIST.deal,
    ["owner", "stage", "source", "priority", "date_period"],
    "deal dimensions exact",
  );
}

{
  assertSameMembers(
    DIMENSION_ALLOWLIST.lead,
    ["owner", "status", "source", "date_period"],
    "lead dimensions exact",
  );
}

{
  assertSameMembers(
    DIMENSION_ALLOWLIST.task,
    ["owner", "status", "priority", "date_period"],
    "task dimensions exact",
  );
}

{
  assertSameMembers(
    DIMENSION_ALLOWLIST.activity,
    ["owner", "kind", "date_period"],
    "activity dimensions exact",
  );
}

// length assertions to catch extra entries
assertEq(DIMENSION_ALLOWLIST.deal.length, 5, "deal dimensions length = 5");
assertEq(DIMENSION_ALLOWLIST.lead.length, 4, "lead dimensions length = 4");
assertEq(DIMENSION_ALLOWLIST.task.length, 4, "task dimensions length = 4");
assertEq(DIMENSION_ALLOWLIST.activity.length, 3, "activity dimensions length = 3");

// ─── MEASURE_ALLOWLIST drift matrix ───────────────────────────────────────────

console.log("\nMEASURE_ALLOWLIST — drift matrix\n");

{
  assertSameMembers(
    MEASURE_ALLOWLIST.deal,
    ["count", "sum_amount", "avg_amount", "avg_cycle_time"],
    "deal measures exact",
  );
}

{
  assertSameMembers(
    MEASURE_ALLOWLIST.lead,
    ["count"],
    "lead measures exact (count only)",
  );
}

{
  assertSameMembers(
    MEASURE_ALLOWLIST.task,
    ["count", "avg_cycle_time"],
    "task measures exact",
  );
}

{
  assertSameMembers(
    MEASURE_ALLOWLIST.activity,
    ["count"],
    "activity measures exact (count only)",
  );
}

assertEq(MEASURE_ALLOWLIST.deal.length, 4, "deal measures length = 4");
assertEq(MEASURE_ALLOWLIST.lead.length, 1, "lead measures length = 1");
assertEq(MEASURE_ALLOWLIST.task.length, 2, "task measures length = 2");
assertEq(MEASURE_ALLOWLIST.activity.length, 1, "activity measures length = 1");

// ─── FILTER_FIELD_ALLOWLIST drift matrix (CRITICAL) ───────────────────────────

console.log("\nFILTER_FIELD_ALLOWLIST — drift matrix (CRITICAL)\n");

{
  assertSameMembers(
    FILTER_FIELD_ALLOWLIST.deal,
    ["owner_user_id", "stage_id", "source", "priority", "pipeline_id"],
    "deal filter fields exact",
  );
}

{
  assertSameMembers(
    FILTER_FIELD_ALLOWLIST.lead,
    ["owner_user_id", "status", "source"],
    "lead filter fields exact",
  );
}

{
  // task has NO 'status' filter field; uses stage_id instead
  assertSameMembers(
    FILTER_FIELD_ALLOWLIST.task,
    ["owner_user_id", "stage_id", "priority", "pipeline_id"],
    "task filter fields exact (no status!)",
  );
  assert(
    !FILTER_FIELD_ALLOWLIST.task.includes("status"),
    "task filter fields do NOT include 'status'",
  );
}

{
  // activity uses actor_user_id (NOT owner_user_id)
  assertSameMembers(
    FILTER_FIELD_ALLOWLIST.activity,
    ["actor_user_id", "kind", "parent_kind"],
    "activity filter fields exact (actor_user_id, not owner_user_id!)",
  );
  assert(
    FILTER_FIELD_ALLOWLIST.activity.includes("actor_user_id"),
    "activity filter fields include 'actor_user_id'",
  );
  assert(
    !FILTER_FIELD_ALLOWLIST.activity.includes("owner_user_id"),
    "activity filter fields do NOT include 'owner_user_id'",
  );
}

assertEq(FILTER_FIELD_ALLOWLIST.deal.length, 5, "deal filter fields length = 5");
assertEq(FILTER_FIELD_ALLOWLIST.lead.length, 3, "lead filter fields length = 3");
assertEq(FILTER_FIELD_ALLOWLIST.task.length, 4, "task filter fields length = 4");
assertEq(FILTER_FIELD_ALLOWLIST.activity.length, 3, "activity filter fields length = 3");

// ─── PERIOD_BUCKET_OPTIONS & FILTER_OPS ───────────────────────────────────────

console.log("\nPERIOD_BUCKET_OPTIONS and FILTER_OPS\n");

{
  assertSameMembers(
    PERIOD_BUCKET_OPTIONS as string[],
    ["day", "week", "month"],
    "PERIOD_BUCKET_OPTIONS exact",
  );
  assertEq(PERIOD_BUCKET_OPTIONS.length, 3, "PERIOD_BUCKET_OPTIONS length = 3");
}

{
  assertSameMembers(
    FILTER_OPS as string[],
    ["eq", "neq", "in", "not_in"],
    "FILTER_OPS exact",
  );
  assertEq(FILTER_OPS.length, 4, "FILTER_OPS length = 4");
}

// ─── Accessor equivalence ─────────────────────────────────────────────────────

console.log("\nAccessor functions\n");

{
  assert(dimensionsFor("deal") === DIMENSION_ALLOWLIST.deal, "dimensionsFor('deal') returns same ref");
  assert(dimensionsFor("lead") === DIMENSION_ALLOWLIST.lead, "dimensionsFor('lead') returns same ref");
  assert(dimensionsFor("task") === DIMENSION_ALLOWLIST.task, "dimensionsFor('task') returns same ref");
  assert(dimensionsFor("activity") === DIMENSION_ALLOWLIST.activity, "dimensionsFor('activity') returns same ref");
}

{
  assert(measuresFor("deal") === MEASURE_ALLOWLIST.deal, "measuresFor('deal') returns same ref");
  assert(measuresFor("lead") === MEASURE_ALLOWLIST.lead, "measuresFor('lead') returns same ref");
  assert(measuresFor("task") === MEASURE_ALLOWLIST.task, "measuresFor('task') returns same ref");
  assert(measuresFor("activity") === MEASURE_ALLOWLIST.activity, "measuresFor('activity') returns same ref");
}

{
  assert(filterFieldsFor("deal") === FILTER_FIELD_ALLOWLIST.deal, "filterFieldsFor('deal') returns same ref");
  assert(filterFieldsFor("lead") === FILTER_FIELD_ALLOWLIST.lead, "filterFieldsFor('lead') returns same ref");
  assert(filterFieldsFor("task") === FILTER_FIELD_ALLOWLIST.task, "filterFieldsFor('task') returns same ref");
  assert(filterFieldsFor("activity") === FILTER_FIELD_ALLOWLIST.activity, "filterFieldsFor('activity') returns same ref");
}

// ─── requiresPeriodBucket ─────────────────────────────────────────────────────

console.log("\nrequiresPeriodBucket\n");

{
  assert(requiresPeriodBucket(["date_period"]), "['date_period'] alone → true");
  assert(requiresPeriodBucket(["owner", "date_period"]), "date_period + other dims → true");
  assert(requiresPeriodBucket(["date_period", "stage"]), "date_period first + another → true");
}

{
  assert(!requiresPeriodBucket([]), "empty dims → false");
  assert(!requiresPeriodBucket(["owner"]), "['owner'] only → false");
  assert(!requiresPeriodBucket(["owner", "stage"]), "['owner', 'stage'] → false");
}

// ─── isValidCombo ─────────────────────────────────────────────────────────────

console.log("\nisValidCombo\n");

{
  // Valid combos
  assert(
    isValidCombo("deal", ["owner"], ["count"]),
    "deal/owner/count → valid",
  );
  assert(
    isValidCombo("deal", ["stage", "date_period"], ["sum_amount", "count"]),
    "deal/stage+date_period/sum_amount+count → valid",
  );
  assert(
    isValidCombo("lead", ["owner", "status"], ["count"]),
    "lead/owner+status/count → valid",
  );
  assert(
    isValidCombo("task", ["priority"], ["avg_cycle_time"]),
    "task/priority/avg_cycle_time → valid",
  );
  assert(
    isValidCombo("activity", ["kind"], ["count"]),
    "activity/kind/count → valid",
  );
  // Empty arrays are considered valid (backend rejects degenerate combos)
  assert(
    isValidCombo("deal", [], []),
    "deal/empty dims/empty measures → valid (degenerate allowed at this layer)",
  );
}

{
  // Invalid: dimension not in allowlist for kind
  assert(
    !isValidCombo("lead", ["stage"], ["count"]),
    "lead/stage dim → invalid (stage not in lead dimensions)",
  );
  assert(
    !isValidCombo("activity", ["status"], ["count"]),
    "activity/status dim → invalid (status not in activity dimensions)",
  );
  assert(
    !isValidCombo("task", ["source"], ["count"]),
    "task/source dim → invalid (source not in task dimensions)",
  );
}

{
  // Invalid: measure not in allowlist for kind
  assert(
    !isValidCombo("lead", ["owner"], ["sum_amount"]),
    "lead/sum_amount measure → invalid",
  );
  assert(
    !isValidCombo("activity", ["kind"], ["avg_cycle_time"]),
    "activity/avg_cycle_time measure → invalid",
  );
  assert(
    !isValidCombo("task", ["owner"], ["avg_amount"]),
    "task/avg_amount measure → invalid",
  );
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(`\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
