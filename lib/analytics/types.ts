// ─── Date-range preset union ──────────────────────────────────────────────────

export type AnalyticsRange = "7d" | "30d" | "90d" | "ytd" | "year" | "custom";

// ─── API response types (snake_case — mirrors schemas.py exactly) ─────────────

/** KpiValue: a single KPI figure with delta against prior equal-length period. */
export interface KpiValueApiResponse {
  current: number;
  previous: number;
  delta: number;
}

/** RevenueKpi: same as KpiValue but also carries currency label. */
export interface RevenueKpiApiResponse {
  current: number;  // raw cents (float)
  previous: number; // raw cents (float)
  delta: number;    // raw cents (float)
  currency: string; // ISO-4217 e.g. "USD"
}

/** KpisOut: all four KPI blocks. Note: these keys are snake_case on the wire. */
export interface KpisApiResponse {
  revenue: RevenueKpiApiResponse;
  deals_closed: KpiValueApiResponse;
  new_leads: KpiValueApiResponse;
  conversion_rate: KpiValueApiResponse;
}

/** A single (date, amount) point in the revenue line chart. */
export interface RevenueSeriesPointApiResponse {
  date: string;         // ISO-8601 date string (bucket label)
  amount_cents: number; // revenue in native currency cents for this bucket
}

/** RevenueSeriesOut: ordered sequence of revenue time-series points. */
export interface RevenueSeriesApiResponse {
  points: RevenueSeriesPointApiResponse[];
  currency: string; // ISO-4217 shared across all points
}

/** Aggregate count of new leads grouped by acquisition source. */
export interface LeadsBySourceItemApiResponse {
  source: string; // "Unknown" when leads.source column is NULL
  count: number;
}

/** Aggregate count of deals grouped by pipeline stage. */
export interface DealsByStageItemApiResponse {
  stage_id: string; // UUID string
  label: string;    // pipeline_stages.name
  count: number;
}

/** Lightweight actor embedded in a recent-activity entry. */
export interface AnalyticsActivityActorApiResponse {
  id: string;           // UUID string
  full_name: string | null;
  email: string | null;
}

/** A single recent-activity entry as returned by the overview endpoint. */
export interface AnalyticsActivityItemApiResponse {
  id: string;              // UUID string
  workspace_id: string;    // UUID string
  actor_user_id: string | null;
  actor: AnalyticsActivityActorApiResponse | null;
  parent_kind: string;
  parent_id: string | null;
  kind: string;
  direction: string | null;
  subject: string | null;
  body: string | null;
  payload: unknown | null;
  occurred_at: string; // ISO-8601 datetime
  created_at: string;  // ISO-8601 datetime
}

/**
 * Top-level overview response from GET /analytics/overview.
 *
 * NOTE: The Pydantic model (AnalyticsOverviewOut) intentionally uses camelCase
 * field names directly so that model_dump() already produces the correct JSON.
 * Therefore the top-level keys are camelCase on the wire:
 *   currency, kpis, revenueSeries, leadsBySource, dealsByStage, recentActivity
 * But the nested structs (kpis, series points, activity items) retain
 * snake_case as defined in their own Pydantic models.
 */
export interface AnalyticsOverviewApiResponse {
  currency: string;
  kpis: KpisApiResponse;
  /** UTC ISO datetimes — the resolved [start, end) of the selected range. */
  periodStart: string;
  periodEnd: string;
  revenueSeries: RevenueSeriesApiResponse;
  leadsBySource: LeadsBySourceItemApiResponse[];
  dealsByStage: DealsByStageItemApiResponse[];
  recentActivity: AnalyticsActivityItemApiResponse[];
}

/** Background export job response (202 status). */
export interface AnalyticsExportBackgroundApiResponse {
  task_id: string;
  status?: string;
}

// ─── UI types (camelCase) ─────────────────────────────────────────────────────

export interface KpiValue {
  current: number;
  previous: number;
  delta: number;
}

export interface RevenueKpi {
  /** Revenue current figure in raw cents. Divide by 100 for display. */
  currentCents: number;
  /** Revenue previous figure in raw cents. Divide by 100 for display. */
  previousCents: number;
  deltaCents: number;
  currency: string;
}

export interface Kpis {
  revenue: RevenueKpi;
  dealsClosed: KpiValue;
  newLeads: KpiValue;
  conversionRate: KpiValue;
}

export interface RevenueSeriesPoint {
  date: string;
  amountCents: number;
}

export interface RevenueSeries {
  points: RevenueSeriesPoint[];
  currency: string;
}

export interface LeadsBySourceItem {
  source: string;
  count: number;
}

export interface DealsByStageItem {
  stageId: string;
  label: string;
  count: number;
}

export interface AnalyticsActivityActor {
  id: string;
  fullName: string | null;
  email: string | null;
}

export interface AnalyticsActivityItem {
  id: string;
  workspaceId: string;
  actorUserId: string | null;
  actor: AnalyticsActivityActor | null;
  parentKind: string;
  parentId: string | null;
  kind: string;
  direction: string | null;
  subject: string | null;
  body: string | null;
  payload: unknown | null;
  occurredAt: string;
  createdAt: string;
}

export interface AnalyticsOverview {
  currency: string;
  kpis: Kpis;
  /** UTC ISO datetimes — passed to list drill-downs so the list total == the KPI. */
  periodStart: string;
  periodEnd: string;
  revenueSeries: RevenueSeries;
  leadsBySource: LeadsBySourceItem[];
  dealsByStage: DealsByStageItem[];
  recentActivity: AnalyticsActivityItem[];
}

/**
 * Result of requestExport — discriminated union so callers can detect
 * sync (CSV blob) vs background (task_id from 202) without inspecting
 * raw HTTP status.
 */
export type AnalyticsExportResult =
  | { kind: "sync"; csvText: string }
  | { kind: "background"; taskId: string };

// ─── snake→camel mapper functions ─────────────────────────────────────────────

function mapKpiValue(raw: KpiValueApiResponse): KpiValue {
  return {
    current: raw.current,
    previous: raw.previous,
    delta: raw.delta,
  };
}

function mapRevenueKpi(raw: RevenueKpiApiResponse): RevenueKpi {
  return {
    currentCents: raw.current,
    previousCents: raw.previous,
    deltaCents: raw.delta,
    currency: raw.currency,
  };
}

function mapKpis(raw: KpisApiResponse): Kpis {
  return {
    revenue: mapRevenueKpi(raw.revenue),
    dealsClosed: mapKpiValue(raw.deals_closed),
    newLeads: mapKpiValue(raw.new_leads),
    conversionRate: mapKpiValue(raw.conversion_rate),
  };
}

function mapRevenueSeriesPoint(
  raw: RevenueSeriesPointApiResponse
): RevenueSeriesPoint {
  return {
    date: raw.date,
    amountCents: raw.amount_cents,
  };
}

function mapRevenueSeries(raw: RevenueSeriesApiResponse): RevenueSeries {
  return {
    points: raw.points.map(mapRevenueSeriesPoint),
    currency: raw.currency,
  };
}

function mapLeadsBySourceItem(
  raw: LeadsBySourceItemApiResponse
): LeadsBySourceItem {
  return {
    source: raw.source,
    count: raw.count,
  };
}

function mapDealsByStageItem(
  raw: DealsByStageItemApiResponse
): DealsByStageItem {
  return {
    stageId: raw.stage_id,
    label: raw.label,
    count: raw.count,
  };
}

function mapActivityActor(
  raw: AnalyticsActivityActorApiResponse
): AnalyticsActivityActor {
  return {
    id: raw.id,
    fullName: raw.full_name,
    email: raw.email,
  };
}

function mapActivityItem(
  raw: AnalyticsActivityItemApiResponse
): AnalyticsActivityItem {
  return {
    id: raw.id,
    workspaceId: raw.workspace_id,
    actorUserId: raw.actor_user_id,
    actor: raw.actor ? mapActivityActor(raw.actor) : null,
    parentKind: raw.parent_kind,
    parentId: raw.parent_id,
    kind: raw.kind,
    direction: raw.direction,
    subject: raw.subject,
    body: raw.body,
    payload: raw.payload,
    occurredAt: raw.occurred_at,
    createdAt: raw.created_at,
  };
}

/**
 * Maps the raw API overview response (mixed camelCase top-level / snake_case
 * nested fields) to the fully-camelCase UI type.
 *
 * Revenue current/previous/delta remain as raw cents in the UI type
 * (suffixed *Cents) so display components can choose how to format them.
 */
export function mapOverview(
  raw: AnalyticsOverviewApiResponse
): AnalyticsOverview {
  return {
    currency: raw.currency,
    kpis: mapKpis(raw.kpis),
    periodStart: raw.periodStart,
    periodEnd: raw.periodEnd,
    revenueSeries: mapRevenueSeries(raw.revenueSeries),
    leadsBySource: raw.leadsBySource.map(mapLeadsBySourceItem),
    dealsByStage: raw.dealsByStage.map(mapDealsByStageItem),
    recentActivity: raw.recentActivity.map(mapActivityItem),
  };
}
