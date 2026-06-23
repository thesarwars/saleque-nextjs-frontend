/**
 * Pure helper functions for KPI formatting and range-to-params mapping.
 * Extracted so they can be unit-tested without a React environment.
 */

import type { AnalyticsRange } from "@/lib/analytics/types";

// ─── Currency formatting ─────────────────────────────────────────────────────

/**
 * Format raw cents into a locale-aware currency string.
 * e.g. formatCents(4250000, "USD") → "$42,500.00"
 */
export function formatCents(cents: number, currency: string): string {
  const amount = cents / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    // Fallback if unknown currency code
    return `${(amount).toFixed(2)} ${currency}`;
  }
}

// ─── Trend string builders ────────────────────────────────────────────────────

/**
 * Build a trend label for a plain count KPI (dealsClosed, newLeads).
 * Shows the signed delta count, e.g. "+3 vs prev period" or "-5 vs prev period".
 */
export function buildCountTrend(delta: number): string {
  const sign = delta >= 0 ? "+" : "";
  return `${sign}${delta} vs prev period`;
}

/**
 * Build a trend label for a revenue KPI given raw cent delta.
 * Shows a signed currency-formatted delta, e.g. "+$1,000.00 vs prev period".
 */
export function buildRevenueTrend(deltaCents: number, currency: string): string {
  const sign = deltaCents >= 0 ? "+" : "";
  return `${sign}${formatCents(Math.abs(deltaCents), currency)} vs prev period`;
}

/**
 * Build a trend label for conversion rate (percentage points).
 * e.g. "+2.5 pts vs prev period" or "-1.3 pts vs prev period".
 */
export function buildRateTrend(delta: number): string {
  const sign = delta >= 0 ? "+" : "";
  return `${sign}${delta.toFixed(1)} pts vs prev period`;
}

/**
 * Format a conversion rate number as a percentage string.
 * e.g. formatRate(24.5) → "24.5%"
 */
export function formatRate(value: number): string {
  return `${value.toFixed(1)}%`;
}

// ─── Range-to-params mapping ─────────────────────────────────────────────────

export type RangeParams =
  | { range: Exclude<AnalyticsRange, "custom">; from?: undefined; to?: undefined }
  | { range: "custom"; from: string; to: string };

/**
 * UI label for each date range option shown in the picker.
 */
export const RANGE_LABELS: { label: string; value: AnalyticsRange | "today" }[] = [
  { label: "Today", value: "today" },
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "90 Days", value: "90d" },
  { label: "This Year", value: "ytd" },
  { label: "Last Year", value: "year" },
  { label: "Custom", value: "custom" },
];

/**
 * Returns today's date as an ISO-8601 date string (YYYY-MM-DD).
 */
export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Map a UI range value (which includes the synthetic "today" label) to
 * the API parameters. "today" is not a backend enum value — it maps to
 * range="custom" with from=to=today.
 */
export function rangeToParams(
  uiRange: AnalyticsRange | "today",
  customFrom?: string,
  customTo?: string
): RangeParams {
  if (uiRange === "today") {
    const today = todayIso();
    return { range: "custom", from: today, to: today };
  }
  if (uiRange === "custom") {
    const from = customFrom ?? todayIso();
    const to = customTo ?? todayIso();
    return { range: "custom", from, to };
  }
  return { range: uiRange };
}
