/**
 * Pure helper functions for chart data transforms (T16).
 *
 * No React or browser APIs — fully testable in Node via tsx.
 */

import type {
  RevenueSeriesPoint,
  LeadsBySourceItem,
  DealsByStageItem,
  AnalyticsActivityActor,
} from "@/lib/analytics/types";

// ─── Color palette for pie chart slices ──────────────────────────────────────

/** Ordered list of slice colours. Cycles for sources beyond palette length. */
export const PIE_COLORS: string[] = [
  "#ffccb3", // Peach
  "#b3c6ff", // Light Blue
  "#ffb3d9", // Light Pink
  "#b3e6cc", // Light Green
  "#e6ccff", // Light Purple
  "#ffe4b3", // Light Orange
  "#b3e4e6", // Light Teal
  "#f0b3b3", // Light Rose
];

// ─── Revenue series ───────────────────────────────────────────────────────────

export interface RevenueChartRow {
  /** Short display label for the X axis (e.g. "Jun 1" or "2026-06-01" when no
   *  parser is available). */
  label: string;
  /** Revenue amount in display dollars (amountCents / 100). */
  revenue: number;
}

/**
 * Map RevenueSeries points into recharts-friendly rows.
 *
 * - Divides amountCents by 100 so the Y axis is in dollars.
 * - Produces a short label: "MMM D" when the date is parseable, raw date otherwise.
 */
export function mapRevenueSeriesPoints(
  points: RevenueSeriesPoint[]
): RevenueChartRow[] {
  return points.map((p) => {
    let label = p.date;
    try {
      // ISO date "YYYY-MM-DD" → e.g. "Jun 1"
      const d = new Date(`${p.date}T00:00:00`);
      if (!isNaN(d.getTime())) {
        label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      }
    } catch {
      // leave label as raw date string
    }
    return { label, revenue: p.amountCents / 100 };
  });
}

/**
 * Returns true when every row has revenue === 0 (empty-chart guard).
 */
export function isAllZero(rows: RevenueChartRow[]): boolean {
  return rows.every((r) => r.revenue === 0);
}

// ─── Leads by source ──────────────────────────────────────────────────────────

export interface PieSlice {
  name: string;
  value: number;
}

/**
 * Map LeadsBySourceItem[] to recharts PieChart-friendly slices.
 * Items with count === 0 are omitted to avoid zero-degree pie slices.
 */
export function mapLeadsForPie(items: LeadsBySourceItem[]): PieSlice[] {
  return items
    .filter((item) => item.count > 0)
    .map((item) => ({ name: item.source, value: item.count }));
}

// ─── Deals by stage ───────────────────────────────────────────────────────────

export interface DealBarRow {
  stageId: string;
  label: string;
  deals: number;
}

/**
 * Map DealsByStageItem[] to recharts BarChart-friendly rows.
 * Preserves all stages including zero-count ones (live snapshot).
 */
export function mapDealsForBar(items: DealsByStageItem[]): DealBarRow[] {
  return items.map((item) => ({
    stageId: item.stageId,
    label: item.label,
    deals: item.count,
  }));
}

// ─── Activity helpers ─────────────────────────────────────────────────────────

/**
 * Resolve a display label for an activity actor.
 * Priority: fullName → email → "System"
 */
export function resolveActorLabel(
  actor: AnalyticsActivityActor | null | undefined
): string {
  if (!actor) return "System";
  if (actor.fullName) return actor.fullName;
  if (actor.email) return actor.email;
  return "System";
}

/**
 * Format an activity kind + optional subject into a human-readable label.
 * e.g. kind="email", subject="Follow up" → "Email: Follow up"
 *      kind="note", subject=null → "Note"
 *      kind="deal_won", subject=null → "Deal Won"
 */
export function formatActivityKind(kind: string, subject: string | null): string {
  // Convert snake_case or kebab-case to Title Case
  const kindLabel = kind
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  if (subject) {
    return `${kindLabel}: ${subject}`;
  }
  return kindLabel;
}

/**
 * Format an ISO-8601 datetime string into a relative time label.
 * e.g. "2026-06-15T10:00:00Z" → "2h ago", "3d ago", or a date string for older.
 *
 * Falls back to the raw string if parsing fails.
 */
export function formatActivityTime(occurredAt: string): string {
  try {
    const now = Date.now();
    const then = new Date(occurredAt).getTime();
    if (isNaN(then)) return occurredAt;

    const diffMs = now - then;
    const diffSec = Math.floor(diffMs / 1000);

    if (diffSec < 60) return "just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 30) return `${diffDay}d ago`;

    // Older than 30 days — show a formatted date
    return new Date(occurredAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return occurredAt;
  }
}
