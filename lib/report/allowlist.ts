import type { Dimension, FilterOp, Measure, PeriodBucket, ReportKind } from "./types";

// ─── Dimension allowlist ──────────────────────────────────────────────────────

/**
 * Per-kind set of valid grouping dimensions.
 *
 * Mirrors the backend GroupBy enum subsets defined per entity router.
 * Only dimensions present here may appear in ReportDefinition.dimensions.
 */
export const DIMENSION_ALLOWLIST: Record<ReportKind, Dimension[]> = {
  deal:     ["owner", "stage", "source", "priority", "date_period"],
  lead:     ["owner", "status", "source", "date_period"],
  task:     ["owner", "status", "priority", "date_period"],
  activity: ["owner", "kind", "date_period"],
};

// ─── Measure allowlist ────────────────────────────────────────────────────────

/**
 * Per-kind set of valid aggregation measures.
 *
 * Mirrors the backend Measure enum subsets. Only measures listed here may
 * appear in ReportDefinition.measures for the given kind.
 */
export const MEASURE_ALLOWLIST: Record<ReportKind, Measure[]> = {
  deal:     ["count", "sum_amount", "avg_amount", "avg_cycle_time"],
  lead:     ["count"],
  task:     ["count", "avg_cycle_time"],
  activity: ["count"],
};

// ─── Filter field allowlist ───────────────────────────────────────────────────

/**
 * Per-kind set of valid filter column names — these are the backend
 * `_filter_cols` identifiers, NOT dimension names. They differ in several
 * important ways:
 *
 * - deal   "owner"      dimension  → filter field "owner_user_id"
 * - task   has "status" dimension  → NO "status" filter field
 * - activity "owner"   dimension  → filter field "actor_user_id" (not owner_user_id)
 *
 * Always validate ReportFilter.field against filterFieldsFor(kind) before
 * sending to the API.
 */
export const FILTER_FIELD_ALLOWLIST: Record<ReportKind, string[]> = {
  deal:     ["owner_user_id", "stage_id", "source", "priority", "pipeline_id"],
  lead:     ["owner_user_id", "status", "source"],
  task:     ["owner_user_id", "stage_id", "priority", "pipeline_id"],
  activity: ["actor_user_id", "kind", "parent_kind"],
};

// ─── Period bucket & filter op options ───────────────────────────────────────

/** Ordered list of valid period bucketing granularities for UI pickers. */
export const PERIOD_BUCKET_OPTIONS: PeriodBucket[] = ["day", "week", "month"];

/** Ordered list of valid filter comparison operators for UI pickers. */
export const FILTER_OPS: FilterOp[] = ["eq", "neq", "in", "not_in"];

// ─── Helper accessors ─────────────────────────────────────────────────────────

/** Returns the allowed dimensions for the given report kind. */
export function dimensionsFor(kind: ReportKind): Dimension[] {
  return DIMENSION_ALLOWLIST[kind];
}

/** Returns the allowed measures for the given report kind. */
export function measuresFor(kind: ReportKind): Measure[] {
  return MEASURE_ALLOWLIST[kind];
}

/**
 * Returns the allowed filter field names for the given report kind.
 *
 * Note: these are backend column identifiers, not dimension names.
 */
export function filterFieldsFor(kind: ReportKind): string[] {
  return FILTER_FIELD_ALLOWLIST[kind];
}

// ─── Validation helpers ───────────────────────────────────────────────────────

/**
 * Returns true iff every dimension is valid for kind AND every measure is
 * valid for kind. An empty dimensions or measures array is considered valid
 * (the backend will reject degenerate combos at runtime).
 */
export function isValidCombo(
  kind: ReportKind,
  dimensions: Dimension[],
  measures: Measure[],
): boolean {
  const allowedDims = dimensionsFor(kind);
  const allowedMeasures = measuresFor(kind);
  return (
    dimensions.every((d) => allowedDims.includes(d)) &&
    measures.every((m) => allowedMeasures.includes(m))
  );
}

/**
 * Returns true iff the dimensions array includes `"date_period"`.
 * When true, `period_bucket` is required in the ReportDefinition.
 */
export function requiresPeriodBucket(dimensions: Dimension[]): boolean {
  return dimensions.includes("date_period");
}
