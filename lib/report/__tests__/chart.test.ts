/**
 * Unit tests for lib/report/chart.ts (STORY-074 T6).
 *
 * Self-contained — no external test-runner required. Run with:
 *   pnpm dlx tsx lib/report/__tests__/chart.test.ts
 *
 * Coverage:
 *  - chartFromRun: empty rows → type 'empty'
 *  - chartFromRun: date_period dim → 'line' with sorted x, one series per measure
 *  - chartFromRun: single dim + measures=['count'] → 'pie'
 *  - chartFromRun: single dim + non-count measure → 'bar'
 *  - chartFromRun: multiple dims → 'bar' with xKey='label', concatenated labels
 *  - formatMeasureValue: sum_amount in cents → "$N,NNN.NN"
 *  - formatMeasureValue: avg_amount in cents → "$N,NNN.NN"
 *  - formatMeasureValue: avg_cycle_time → "N.N days"
 *  - formatMeasureValue: count → integer with thousands separators
 *  - formatMeasureValue: defensive 0 / NaN / Infinity coercion
 *  - measureLabel: human-readable label for each Measure key
 */

import {
  chartFromRun,
  formatMeasureValue,
  measureLabel,
} from "@/lib/report/chart";
import type { AggRow, ReportDefinition } from "@/lib/report/types";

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

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeRow(
  dimensionValues: Record<string, unknown>,
  measureValues: Record<string, number>,
): AggRow {
  return { dimension_values: dimensionValues, measure_values: measureValues };
}

function makeDefinition(
  kind: ReportDefinition["kind"],
  dimensions: ReportDefinition["dimensions"],
  measures: ReportDefinition["measures"],
  extras: Partial<ReportDefinition> = {},
): ReportDefinition {
  return { kind, dimensions, measures, filters: [], ...extras };
}

// ─── chartFromRun: empty rows → 'empty' ───────────────────────────────────────

console.log("\nchartFromRun — empty rows\n");

{
  const chart = chartFromRun(
    makeDefinition("deal", ["owner"], ["count"]),
    [],
  );
  assertEq(chart.type, "empty", "0 rows → type 'empty'");
}

{
  const chart = chartFromRun(
    makeDefinition("lead", ["date_period"], ["count"], { period_bucket: "month" }),
    [],
  );
  assertEq(chart.type, "empty", "0 rows + date_period dim → type 'empty' (not line)");
}

// ─── chartFromRun: date_period → 'line' ───────────────────────────────────────

console.log("\nchartFromRun — date_period → line\n");

{
  const rows = [
    makeRow({ date_period: "2026-06" }, { count: 5 }),
    makeRow({ date_period: "2026-04" }, { count: 2 }),
    makeRow({ date_period: "2026-05" }, { count: 8 }),
  ];
  const def = makeDefinition("deal", ["date_period"], ["count"], { period_bucket: "month" });
  const chart = chartFromRun(def, rows);

  assertEq(chart.type, "line", "date_period dim → type 'line'");

  if (chart.type === "line") {
    assertEq(chart.xKey, "date_period", "line xKey === 'date_period'");
    assertEq(chart.series.length, 1, "one measure → one series");
    assertEq(chart.series[0].key, "count", "series[0].key === 'count'");
    assertEq(chart.series[0].label, "Count", "series[0].label === 'Count'");
    assertEq(chart.data.length, 3, "3 rows → 3 data points");

    // Data must be sorted ascending by date_period
    assertEq(
      String(chart.data[0]["date_period"]),
      "2026-04",
      "sorted: first bucket is '2026-04'",
    );
    assertEq(
      String(chart.data[1]["date_period"]),
      "2026-05",
      "sorted: second bucket is '2026-05'",
    );
    assertEq(
      String(chart.data[2]["date_period"]),
      "2026-06",
      "sorted: third bucket is '2026-06'",
    );

    // Measure values are mapped per row
    assertEq(chart.data[0]["count"] as number, 2, "sorted: data[0].count === 2");
    assertEq(chart.data[1]["count"] as number, 8, "sorted: data[1].count === 8");
    assertEq(chart.data[2]["count"] as number, 5, "sorted: data[2].count === 5");
  }
}

{
  // Multiple measures on a line chart
  const rows = [
    makeRow({ date_period: "2026-01" }, { count: 3, sum_amount: 50000 }),
    makeRow({ date_period: "2026-02" }, { count: 7, sum_amount: 120000 }),
  ];
  const def = makeDefinition(
    "deal",
    ["date_period"],
    ["count", "sum_amount"],
    { period_bucket: "month" },
  );
  const chart = chartFromRun(def, rows);

  assertEq(chart.type, "line", "2 measures + date_period → line");

  if (chart.type === "line") {
    assertEq(chart.series.length, 2, "2 measures → 2 series");
    assertEq(chart.series[0].key, "count", "first series key === 'count'");
    assertEq(chart.series[1].key, "sum_amount", "second series key === 'sum_amount'");
    assertEq(chart.data[0]["sum_amount"] as number, 50000, "data[0].sum_amount === 50000");
    assertEq(chart.data[1]["sum_amount"] as number, 120000, "data[1].sum_amount === 120000");
  }
}

{
  // Missing measure value in row → defaults to 0
  const rows = [
    makeRow({ date_period: "2026-01" }, {}),  // count missing
  ];
  const def = makeDefinition("lead", ["date_period"], ["count"], { period_bucket: "week" });
  const chart = chartFromRun(def, rows);

  assertEq(chart.type, "line", "missing measure value → still line");
  if (chart.type === "line") {
    assertEq(chart.data[0]["count"] as number, 0, "missing measure value defaults to 0");
  }
}

// ─── chartFromRun: single dim + count-only → 'pie' ───────────────────────────

console.log("\nchartFromRun — single categorical dim + count → pie\n");

{
  const rows = [
    makeRow({ owner: "Alice" }, { count: 10 }),
    makeRow({ owner: "Bob" }, { count: 4 }),
    makeRow({ owner: "Carol" }, { count: 7 }),
  ];
  const def = makeDefinition("deal", ["owner"], ["count"]);
  const chart = chartFromRun(def, rows);

  assertEq(chart.type, "pie", "single dim + measures=['count'] → type 'pie'");

  if (chart.type === "pie") {
    assertEq(chart.nameKey, "name", "pie nameKey === 'name'");
    assertEq(chart.valueKey, "value", "pie valueKey === 'value'");
    assertEq(chart.data.length, 3, "3 rows → 3 pie slices");
    assertEq(chart.data[0].name, "Alice", "slice[0].name === 'Alice'");
    assertEq(chart.data[0].value, 10, "slice[0].value === 10");
    assertEq(chart.data[1].name, "Bob", "slice[1].name === 'Bob'");
    assertEq(chart.data[2].name, "Carol", "slice[2].name === 'Carol'");
    // Each slice has a color string
    assert(typeof chart.data[0].color === "string" && chart.data[0].color.length > 0, "slice has color string");
  }
}

{
  // Pie colors cycle from PIE_COLORS palette
  const rows = Array.from({ length: 3 }, (_, i) =>
    makeRow({ stage: `Stage ${i}` }, { count: i + 1 }),
  );
  const def = makeDefinition("deal", ["stage"], ["count"]);
  const chart = chartFromRun(def, rows);

  assertEq(chart.type, "pie", "stage + count → pie");
  if (chart.type === "pie") {
    // Colors for slices 0 and 1 should differ (palette cycles, but first two should be distinct for any palette > 1)
    assert(chart.data.length === 3, "3-stage pie has 3 slices");
  }
}

// ─── chartFromRun: single dim + non-count measure → 'bar' ────────────────────

console.log("\nchartFromRun — single dim + non-count measure → bar\n");

{
  const rows = [
    makeRow({ stage: "Qualified" }, { sum_amount: 300000 }),
    makeRow({ stage: "Proposal" }, { sum_amount: 150000 }),
  ];
  const def = makeDefinition("deal", ["stage"], ["sum_amount"]);
  const chart = chartFromRun(def, rows);

  assertEq(chart.type, "bar", "single dim + sum_amount → type 'bar'");

  if (chart.type === "bar") {
    assertEq(chart.xKey, "stage", "single-dim bar: xKey === dimension name ('stage')");
    assertEq(chart.series.length, 1, "one measure → one series");
    assertEq(chart.series[0].key, "sum_amount", "series[0].key === 'sum_amount'");
    assertEq(chart.series[0].label, "Total Amount", "series[0].label === 'Total Amount'");
    assertEq(chart.data.length, 2, "2 rows → 2 bar data points");
    assertEq(String(chart.data[0]["stage"]), "Qualified", "bar data[0].stage === 'Qualified'");
    assertEq(chart.data[0]["sum_amount"] as number, 300000, "bar data[0].sum_amount === 300000");
  }
}

{
  // Single dim + avg_cycle_time → bar
  const rows = [
    makeRow({ owner: "Alice" }, { avg_cycle_time: 4.2 }),
    makeRow({ owner: "Bob" }, { avg_cycle_time: 7.8 }),
  ];
  const def = makeDefinition("task", ["owner"], ["avg_cycle_time"]);
  const chart = chartFromRun(def, rows);

  assertEq(chart.type, "bar", "task/owner/avg_cycle_time → bar");
  if (chart.type === "bar") {
    assertEq(chart.xKey, "owner", "xKey === 'owner'");
    assertEq(chart.series[0].key, "avg_cycle_time", "series key === 'avg_cycle_time'");
    assertEq(chart.series[0].label, "Avg Cycle Time", "series label === 'Avg Cycle Time'");
  }
}

// ─── chartFromRun: multiple dims → 'bar' with xKey='label' ───────────────────

console.log("\nchartFromRun — multiple dims → bar with synthetic 'label' xKey\n");

{
  const rows = [
    makeRow({ owner: "Alice", stage: "New" }, { count: 3 }),
    makeRow({ owner: "Bob", stage: "Won" }, { count: 5 }),
    makeRow({ owner: "Alice", stage: "Won" }, { count: 1 }),
  ];
  const def = makeDefinition("deal", ["owner", "stage"], ["count"]);
  const chart = chartFromRun(def, rows);

  assertEq(chart.type, "bar", "multiple dims → type 'bar'");

  if (chart.type === "bar") {
    assertEq(chart.xKey, "label", "multi-dim bar: xKey === 'label'");
    assertEq(chart.data.length, 3, "3 rows → 3 bar entries");

    // Labels are dimension values joined with " / "
    assertEq(
      String(chart.data[0]["label"]),
      "Alice / New",
      "multi-dim label[0] === 'Alice / New'",
    );
    assertEq(
      String(chart.data[1]["label"]),
      "Bob / Won",
      "multi-dim label[1] === 'Bob / Won'",
    );
    assertEq(
      String(chart.data[2]["label"]),
      "Alice / Won",
      "multi-dim label[2] === 'Alice / Won'",
    );

    // Measure values still present
    assertEq(chart.data[0]["count"] as number, 3, "multi-dim data[0].count === 3");
    assertEq(chart.data[1]["count"] as number, 5, "multi-dim data[1].count === 5");
  }
}

{
  // Three dimensions
  const rows = [
    makeRow({ owner: "X", stage: "New", priority: "high" }, { count: 2 }),
  ];
  const def = makeDefinition("deal", ["owner", "stage", "priority"], ["count"]);
  const chart = chartFromRun(def, rows);

  assertEq(chart.type, "bar", "3 dims → bar");
  if (chart.type === "bar") {
    assertEq(chart.xKey, "label", "3 dims: xKey === 'label'");
    assertEq(
      String(chart.data[0]["label"]),
      "X / New / high",
      "3-dim label joined with ' / '",
    );
  }
}

// ─── formatMeasureValue ───────────────────────────────────────────────────────

console.log("\nformatMeasureValue\n");

{
  // sum_amount: value is in cents
  assertEq(
    formatMeasureValue("sum_amount", 123450),
    "$1,234.50",
    "sum_amount 123450 cents → '$1,234.50'",
  );
  assertEq(
    formatMeasureValue("sum_amount", 100000),
    "$1,000.00",
    "sum_amount 100000 cents → '$1,000.00'",
  );
  assertEq(
    formatMeasureValue("sum_amount", 0),
    "$0.00",
    "sum_amount 0 → '$0.00'",
  );
}

{
  // avg_amount: also in cents
  assertEq(
    formatMeasureValue("avg_amount", 5050),
    "$50.50",
    "avg_amount 5050 cents → '$50.50'",
  );
  assertEq(
    formatMeasureValue("avg_amount", 0),
    "$0.00",
    "avg_amount 0 → '$0.00'",
  );
}

{
  // avg_cycle_time: value is in days (not cents)
  assertEq(
    formatMeasureValue("avg_cycle_time", 3.5),
    "3.5 days",
    "avg_cycle_time 3.5 → '3.5 days'",
  );
  assertEq(
    formatMeasureValue("avg_cycle_time", 0),
    "0.0 days",
    "avg_cycle_time 0 → '0.0 days'",
  );
  assertEq(
    formatMeasureValue("avg_cycle_time", 10),
    "10.0 days",
    "avg_cycle_time 10 → '10.0 days'",
  );
  assertEq(
    formatMeasureValue("avg_cycle_time", 1.75),
    "1.8 days",
    "avg_cycle_time 1.75 → '1.8 days' (one decimal, rounds)",
  );
}

{
  // count: integer with thousands separators, no decimals
  assertEq(
    formatMeasureValue("count", 1000),
    "1,000",
    "count 1000 → '1,000'",
  );
  assertEq(
    formatMeasureValue("count", 0),
    "0",
    "count 0 → '0'",
  );
  assertEq(
    formatMeasureValue("count", 42),
    "42",
    "count 42 → '42'",
  );
  assertEq(
    formatMeasureValue("count", 1234567),
    "1,234,567",
    "count 1234567 → '1,234,567'",
  );
}

{
  // Defensive: NaN → coerced to 0
  assertEq(
    formatMeasureValue("sum_amount", NaN),
    "$0.00",
    "sum_amount NaN → '$0.00'",
  );
  assertEq(
    formatMeasureValue("avg_cycle_time", NaN),
    "0.0 days",
    "avg_cycle_time NaN → '0.0 days'",
  );
  assertEq(
    formatMeasureValue("count", NaN),
    "0",
    "count NaN → '0'",
  );
}

{
  // Defensive: Infinity → coerced to 0
  assertEq(
    formatMeasureValue("sum_amount", Infinity),
    "$0.00",
    "sum_amount Infinity → '$0.00'",
  );
  assertEq(
    formatMeasureValue("count", -Infinity),
    "0",
    "count -Infinity → '0'",
  );
}

// ─── measureLabel ─────────────────────────────────────────────────────────────

console.log("\nmeasureLabel\n");

assertEq(measureLabel("count"), "Count", "measureLabel('count') === 'Count'");
assertEq(measureLabel("sum_amount"), "Total Amount", "measureLabel('sum_amount') === 'Total Amount'");
assertEq(measureLabel("avg_amount"), "Avg Amount", "measureLabel('avg_amount') === 'Avg Amount'");
assertEq(measureLabel("avg_cycle_time"), "Avg Cycle Time", "measureLabel('avg_cycle_time') === 'Avg Cycle Time'");

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log(`\n${passed + failed} assertions: ${passed} passed, ${failed} failed\n`);
if (failed > 0) {
  process.exit(1);
}
