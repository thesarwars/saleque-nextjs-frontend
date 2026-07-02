// ─── Report kind / dimension / measure / bucket enums ────────────────────────

/** The entity kind a saved report runs against. */
export type ReportKind = "deal" | "lead" | "task" | "activity";

/** Grouping axis that may appear in a saved report definition. */
export type Dimension =
  | "owner"
  | "stage"
  | "status"
  | "source"
  | "date_period"
  | "priority"
  | "kind";

/** Aggregation measure that may appear in a saved report definition. */
export type Measure =
  | "count"
  | "sum_amount"
  | "avg_amount"
  | "avg_cycle_time";

/** Time-series bucketing granularity (required when date_period is a dimension). */
export type PeriodBucket = "day" | "week" | "month";

/** Comparison operator used in report filter predicates. */
export type FilterOp = "eq" | "neq" | "in" | "not_in";

/** Report sharing visibility. */
export type Visibility = "private" | "workspace";

// ─── API request / response types (snake_case — mirrors schemas.py exactly) ──

/**
 * A single filter predicate applied to a report run.
 *
 * `field` must be one of the backend _filter_cols for the chosen ReportKind
 * (see lib/report/allowlist.ts for the per-kind allowlists).
 */
export interface ReportFilter {
  field: string;
  op: FilterOp;
  value: unknown;
}

/**
 * The core query definition embedded inside a saved report.
 *
 * All fields are WIRE-typed (snake_case) and sent verbatim to the backend.
 * `period_bucket` is required when `dimensions` includes `"date_period"`.
 */
export interface ReportDefinition {
  kind: ReportKind;
  dimensions: Dimension[];
  measures: Measure[];
  filters: ReportFilter[];
  date_from?: string;  // ISO-8601 date string
  date_to?: string;    // ISO-8601 date string
  period_bucket?: PeriodBucket;
}

/** Request body for POST /reports — creates a new saved report. */
export interface ReportCreate {
  /** Optional — when omitted/blank the backend auto-generates a name. */
  name?: string;
  definition: ReportDefinition;
  visibility: Visibility;
}

/** Request body for PATCH /reports/:id — partial update of a saved report. */
export interface ReportUpdate {
  name?: string;
  definition?: ReportDefinition;
  visibility?: Visibility;
}

/**
 * A saved report record as returned by the API.
 *
 * NOTE: `definition` is raw JSONB (`Record<string, unknown>`) because the
 * backend serialises it straight from the DB column. Call parseDefinition()
 * in lib/report/api.ts to coerce it to ReportDefinition for UI consumption.
 */
export interface ReportOut {
  id: string;               // UUIDv7 string
  workspace_id: string;     // UUIDv7 string
  owner_user_id: string;    // UUIDv7 string
  name: string;
  definition: Record<string, unknown>;  // raw JSONB — parse before use
  visibility: Visibility;
  created_at: string;       // ISO-8601 datetime
  updated_at: string;       // ISO-8601 datetime
}

/** Paginated list response from GET /reports. */
export interface ReportListOut {
  items: ReportOut[];
  total: number;
}

/**
 * A single aggregated result row from a report run.
 *
 * `dimension_values` keys are dimension names (e.g. `"owner"`, `"stage"`).
 * `measure_values` keys are measure names (e.g. `"count"`, `"sum_amount"`).
 */
export interface AggRow {
  dimension_values: Record<string, unknown>;
  measure_values: Record<string, number>;
}

/** Cross-row totals for numeric measures. */
export interface AggTotals {
  totals: Record<string, number>;
}

/**
 * Full result of POST /reports/:id/run.
 *
 * IMPORTANT: `chart_config` is always `{}` from the backend — the backend
 * intentionally leaves chart rendering to the frontend. Read defensively and
 * derive chart options from `rows` + `definition` instead.
 */
export interface ReportRunOut {
  rows: AggRow[];
  totals: AggTotals;
  chart_config: Record<string, unknown>;  // always {} from backend
}
