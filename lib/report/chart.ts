/**
 * Pure chart-model helpers for the Custom Reports module (STORY-074 T5).
 *
 * No React or browser APIs — fully testable in Node via tsx.
 *
 * Key exports:
 *   measureLabel         — human-readable label for a Measure key
 *   formatMeasureValue   — display-ready string for a raw measure value
 *   ReportChart          — discriminated union of chart model variants
 *   chartFromRun         — derives a ReportChart from a definition + run rows
 *   PIE_COLORS           — re-exported colour palette (from analytics/chartHelpers)
 */

import { PIE_COLORS } from "@/lib/analytics/chartHelpers";
import type { AggRow, Measure, ReportDefinition } from "@/lib/report/types";

// Re-export so callers can get the palette from one report-scoped import.
export { PIE_COLORS };

// ─── Human-readable measure labels ───────────────────────────────────────────

/**
 * Returns the human-readable display label for a Measure key.
 *
 * Used as recharts series labels and table column headers.
 */
export function measureLabel(measure: Measure): string {
  switch (measure) {
    case "count":
      return "Count";
    case "sum_amount":
      return "Total Amount";
    case "avg_amount":
      return "Avg Amount";
    case "avg_cycle_time":
      return "Avg Cycle Time";
  }
}

// ─── Measure value formatter ──────────────────────────────────────────────────

/** Shared Intl formatters — created once at module scope to avoid repeat allocation. */
const _currencyFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const _intFmt = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/**
 * Format a raw measure value for display.
 *
 * - `sum_amount` / `avg_amount`: raw value is in cents → divided by 100 and
 *   formatted as USD currency (e.g. `$1,234.50`).
 *   Non-finite / zero → `"$0.00"`.
 * - `avg_cycle_time`: formatted as `"N.N days"` (one decimal place).
 *   Non-finite / zero → `"0.0 days"`.
 * - `count`: integer with thousands separators (no decimals).
 *   Non-finite / zero → `"0"`.
 *
 * NaN, ±Infinity, and any non-finite value are coerced to 0 before formatting.
 */
export function formatMeasureValue(measure: Measure, value: number): string {
  const safe = Number.isFinite(value) ? value : 0;

  switch (measure) {
    case "sum_amount":
    case "avg_amount":
      return _currencyFmt.format(safe / 100);
    case "avg_cycle_time":
      return `${safe.toFixed(1)} days`;
    case "count":
      return _intFmt.format(Math.round(safe));
  }
}

// ─── ReportChart discriminated union ─────────────────────────────────────────

/** A single series descriptor used in line and bar chart models. */
export interface ChartSeries {
  /** Measure key — matches AggRow.measure_values keys. */
  key: Measure;
  /** Human-readable label for legend / tooltip display. */
  label: string;
}

/** A single slice entry in a pie chart data array. */
export interface PieSliceRow {
  name: string;
  value: number;
  color: string;
}

/**
 * Line chart model — produced when `date_period` is a dimension.
 *
 * `xKey` is always `"date_period"`. Each element in `data` has
 * `{ date_period: "<bucket>", [measureKey]: <number>, ... }`.
 * `data` is sorted ascending by bucket string (ISO dates sort correctly).
 */
export interface LineChart {
  type: "line";
  /** Key in each data row that holds the X-axis (date bucket) value. */
  xKey: string;
  series: ChartSeries[];
  data: Record<string, number | string>[];
}

/**
 * Bar chart model — produced for categorical groupings.
 *
 * `xKey` is the dimension name (single-dim case) or `"label"` (multi-dim case).
 * Each element in `data` has `{ [xKey]: "<category>", [measureKey]: <number>, ... }`.
 */
export interface BarChart {
  type: "bar";
  /** Key in each data row that holds the category label. */
  xKey: string;
  series: ChartSeries[];
  data: Record<string, number | string>[];
}

/**
 * Pie chart model — produced when there is a single dimension and the only
 * measure is `count`.
 *
 * `nameKey` is `"name"` and `valueKey` is `"value"` — recharts PieChart
 * conventions. Each slice is pre-coloured from `PIE_COLORS` (cycling).
 */
export interface PieChart {
  type: "pie";
  /** Key in each data row whose value is the slice name. Always `"name"`. */
  nameKey: string;
  /** Key in each data row whose value is the slice numeric value. Always `"value"`. */
  valueKey: string;
  data: PieSliceRow[];
}

/** Returned when the run produced zero rows — render an empty-state UI instead. */
export interface EmptyChart {
  type: "empty";
}

/** Discriminated union of all chart model variants produced by `chartFromRun`. */
export type ReportChart = LineChart | BarChart | PieChart | EmptyChart;

// ─── chartFromRun ─────────────────────────────────────────────────────────────

/**
 * Derive a deterministic `ReportChart` from a `ReportDefinition` and its run rows.
 *
 * The backend always returns `chart_config: {}`, so all chart type decisions are
 * made client-side from the definition:
 *
 * | Condition                                      | Chart type |
 * |------------------------------------------------|------------|
 * | `rows.length === 0`                            | empty      |
 * | `dimensions` includes `"date_period"`          | line       |
 * | 1 dimension + `measures === ["count"]`         | pie        |
 * | 1 categorical dimension                        | bar        |
 * | Multiple dimensions (MVP)                      | bar (synthetic `"label"` xKey) |
 *
 * Output is deterministic: rows are stable-sorted for the line branch; series
 * order follows `definition.measures` order.
 */
export function chartFromRun(
  definition: ReportDefinition,
  rows: AggRow[],
): ReportChart {
  if (rows.length === 0) {
    return { type: "empty" };
  }

  const { dimensions, measures } = definition;

  // ── LINE: date_period dimension present ──────────────────────────────────────
  if (dimensions.includes("date_period")) {
    const xKey = "date_period";

    const series: ChartSeries[] = measures.map((m) => ({
      key: m,
      label: measureLabel(m),
    }));

    const data: Record<string, number | string>[] = rows
      .map((row): Record<string, number | string> => {
        const bucket = String(row.dimension_values[xKey] ?? "");
        const entry: Record<string, number | string> = { [xKey]: bucket };
        for (const m of measures) {
          entry[m] = row.measure_values[m] ?? 0;
        }
        return entry;
      })
      // ISO date/week/month strings sort correctly as plain strings.
      .sort((a, b) => {
        const av = String(a[xKey]);
        const bv = String(b[xKey]);
        return av < bv ? -1 : av > bv ? 1 : 0;
      });

    return { type: "line", xKey, series, data };
  }

  // ── PIE: single dimension + count-only ───────────────────────────────────────
  if (
    dimensions.length === 1 &&
    measures.length === 1 &&
    measures[0] === "count"
  ) {
    const dim = dimensions[0];

    const data: PieSliceRow[] = rows.map((row, i) => ({
      name: String(row.dimension_values[dim] ?? ""),
      value: row.measure_values["count"] ?? 0,
      color: PIE_COLORS[i % PIE_COLORS.length],
    }));

    return { type: "pie", nameKey: "name", valueKey: "value", data };
  }

  // ── BAR: single categorical dimension ────────────────────────────────────────
  if (dimensions.length === 1) {
    const dim = dimensions[0];
    const xKey: string = dim;

    const series: ChartSeries[] = measures.map((m) => ({
      key: m,
      label: measureLabel(m),
    }));

    const data: Record<string, number | string>[] = rows.map((row) => {
      const entry: Record<string, number | string> = {
        [xKey]: String(row.dimension_values[dim] ?? ""),
      };
      for (const m of measures) {
        entry[m] = row.measure_values[m] ?? 0;
      }
      return entry;
    });

    return { type: "bar", xKey, series, data };
  }

  // ── BAR: multiple dimensions — synthetic 'label' key (MVP) ───────────────────
  // The row label is all dimension values joined with " / " (e.g. "Alice / New").
  const xKey = "label";

  const series: ChartSeries[] = measures.map((m) => ({
    key: m,
    label: measureLabel(m),
  }));

  const data: Record<string, number | string>[] = rows.map((row) => {
    const labelParts = dimensions.map((d) =>
      String(row.dimension_values[d] ?? ""),
    );
    const entry: Record<string, number | string> = {
      label: labelParts.join(" / "),
    };
    for (const m of measures) {
      entry[m] = row.measure_values[m] ?? 0;
    }
    return entry;
  });

  return { type: "bar", xKey, series, data };
}
