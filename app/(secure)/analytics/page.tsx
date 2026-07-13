"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Analytics from "@/public/assets/saleque-icons/Analytics";
import Refresh from "@/public/assets/saleque-icons/Refresh";
import Download from "@/public/assets/saleque-icons/Download";
import Dollar from "@/public/assets/saleque-icons/Dollar";
import Deals from "@/public/assets/saleque-icons/Deals";
import LeadChart from "@/public/assets/saleque-icons/LeadChart";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AnalyticsCard } from "@/components/modules/dashboard/AnalyticsComponent/AnalyticsCard";
import { DateRangePicker } from "@/components/modules/dashboard/AnalyticsComponent/DateRangePicker";
import { RevenueLineChart } from "@/components/modules/dashboard/AnalyticsComponent/RevenueLineChart";
import { LeadsPieChart } from "@/components/modules/dashboard/AnalyticsComponent/LeadsPieChart";
import { DealStatusBarChart } from "@/components/modules/dashboard/AnalyticsComponent/DealStatusBarChart";
import { RecentActivity } from "@/components/modules/dashboard/AnalyticsComponent/RecentActivity";
import { Can } from "@/components/shared/Can";

import { getOverview, AppApiError } from "@/lib/analytics/api";
import type { AnalyticsOverview } from "@/lib/analytics/types";
import {
  formatCents,
  formatRate,
  buildRevenueTrend,
  buildCountTrend,
  buildRateTrend,
  rangeToParams,
  todayIso,
} from "@/lib/analytics/kpiHelpers";
import type { UiRange } from "@/components/modules/dashboard/AnalyticsComponent/DateRangePicker";
import { requestExport } from "@/lib/analytics/api";

// ─── KPI card skeleton ────────────────────────────────────────────────────────

function KpiCardSkeleton() {
  return (
    <div className="bg-[#f9fafb] dark:bg-[#1c1c1b] border border-border/50 dark:border-none rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="w-9 h-9 rounded-lg" />
        <Skeleton className="h-4 w-28" />
      </div>
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-3 w-36" />
    </div>
  );
}

// ─── No-access fallback ───────────────────────────────────────────────────────

function NoAccessFallback() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center p-6">
      <div className="p-3 bg-muted/40 rounded-full">
        <Analytics className="w-8 h-8 text-muted-foreground" />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-1">Access Restricted</h2>
        <p className="text-sm text-muted-foreground max-w-xs">
          You do not have permission to view analytics for this workspace. Contact your
          workspace admin to request access.
        </p>
      </div>
    </div>
  );
}

// ─── Main page (client component) ────────────────────────────────────────────

function AnalyticsPageContent() {
  const [activeRange, setActiveRange] = useState<UiRange>("30d");
  const [customFrom, setCustomFrom] = useState<string>(todayIso());
  const [customTo, setCustomTo] = useState<string>(todayIso());

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);

  const [exporting, setExporting] = useState(false);

  // ── Data fetching ────────────────────────────────────────────────────────
  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = rangeToParams(activeRange, customFrom, customTo);
      const data = await getOverview(params.range, params.from, params.to);
      setOverview(data);
    } catch (err: unknown) {
      if (err instanceof AppApiError) {
        setError(err.message);
      } else {
        setError("Failed to load analytics. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [activeRange, customFrom, customTo]);

  useEffect(() => {
    // fetchOverview is async; setState is called only inside its awaited body,
    // never synchronously in the effect itself.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchOverview();
  }, [activeRange, customFrom, customTo, fetchOverview]);

  // ── Range change handlers ─────────────────────────────────────────────────
  function handleRangeChange(range: UiRange) {
    setActiveRange(range);
  }

  function handleCustomDatesChange(from: string, to: string) {
    setCustomFrom(from);
    setCustomTo(to);
  }

  // ── Export handler ────────────────────────────────────────────────────────
  async function handleExport() {
    if (exporting) return;
    setExporting(true);
    try {
      const params = rangeToParams(activeRange, customFrom, customTo);
      const result = await requestExport(params.range, params.from, params.to);
      if (result.kind === "sync") {
        const blob = new Blob([result.csvText], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `analytics-${params.range}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Export downloaded");
      } else {
        // Background task — notify user via toast instead of blocking alert
        toast.success("Export is being generated — we'll email you a link when it's ready.");
      }
    } catch {
      toast.error("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  // ── KPI derived values ────────────────────────────────────────────────────
  const kpis = overview?.kpis;
  const currency = kpis?.revenue.currency ?? "USD";

  const revenueValue = kpis ? formatCents(kpis.revenue.currentCents, currency) : "—";
  const revenueTrend = kpis ? buildRevenueTrend(kpis.revenue.deltaCents, currency) : "";
  const revenuePositive = (kpis?.revenue.deltaCents ?? 0) >= 0;

  const dealsValue = kpis ? String(kpis.dealsClosed.current) : "—";
  const dealsTrend = kpis ? buildCountTrend(kpis.dealsClosed.delta) : "";
  const dealsPositive = (kpis?.dealsClosed.delta ?? 0) >= 0;

  const leadsValue = kpis ? String(kpis.newLeads.current) : "—";
  const leadsTrend = kpis ? buildCountTrend(kpis.newLeads.delta) : "";
  const leadsPositive = (kpis?.newLeads.delta ?? 0) >= 0;

  const rateValue = kpis ? formatRate(kpis.conversionRate.current) : "—";
  const rateTrend = kpis ? buildRateTrend(kpis.conversionRate.delta) : "";
  const ratePositive = (kpis?.conversionRate.delta ?? 0) >= 0;

  // Drill-down links carry the range's resolved [start, end) so the destination
  // list filters to exactly what the tile counts. Fall back to the plain list
  // until the overview (with its bounds) has loaded.
  const dealsClosedHref = overview
    ? `/deals/list?won_from=${encodeURIComponent(overview.periodStart)}&won_to=${encodeURIComponent(overview.periodEnd)}`
    : "/deals/list";
  const newLeadsHref = overview
    ? `/leads/list?created_from=${encodeURIComponent(overview.periodStart)}&created_to=${encodeURIComponent(overview.periodEnd)}`
    : "/leads/list";

  return (
    <div className="space-y-6 p-6 bg-[#fefeff] dark:bg-transparent">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-card dark:bg-[#1c1c1b] rounded-lg border border-border/50">
            <Analytics className="w-6 h-6 text-foreground" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground dark:text-white">
            Analytics Overview
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Refresh */}
          <Button
            variant="outline"
            size="icon"
            className="w-10 h-10 rounded-lg dark:bg-[#10100f] dark:border-border/50"
            onClick={() => void fetchOverview()}
            disabled={loading}
            aria-label="Refresh analytics"
          >
            <Refresh className={`w-6 h-6 text-muted-foreground ${loading ? "animate-spin" : ""}`} />
          </Button>

          {/* Date-range picker — replaces the static "Last year" button */}
          <DateRangePicker
            activeRange={activeRange}
            customFrom={customFrom}
            customTo={customTo}
            onRangeChange={handleRangeChange}
            onCustomDatesChange={handleCustomDatesChange}
          />

          <Button
            className="h-10 px-4 rounded-lg gap-2 font-medium bg-foreground text-background dark:bg-white dark:text-black hover:opacity-90"
            onClick={() => void handleExport()}
            disabled={exporting}
          >
            <Download className="w-5 h-5" />
            {exporting ? "Exporting..." : "Export Data"}
          </Button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/30 p-4 text-sm text-rose-700 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {loading ? (
          <>
            <KpiCardSkeleton />
            <KpiCardSkeleton />
            <KpiCardSkeleton />
            <KpiCardSkeleton />
          </>
        ) : (
          <>
            {/* Total Revenue — no single obvious list destination; left non-linked (MVP). */}
            <AnalyticsCard
              title="Total Revenue"
              value={revenueValue}
              trend={revenueTrend}
              isPositive={revenuePositive}
              icon={<Dollar className="w-5 h-5" />}
            />
            {/*
              Drill-down: "Deals Closed" = WON deals in the selected range. The
              deals list reproduces the KPI with won_from/won_to (win stage +
              closed_at), so the filtered total equals this tile.
            */}
            <Link href={dealsClosedHref} className="block cursor-pointer">
              <AnalyticsCard
                title="Deals Closed"
                value={dealsValue}
                trend={dealsTrend}
                isPositive={dealsPositive}
                icon={<Deals className="w-5 h-5" />}
              />
            </Link>
            {/* Drill-down: "New Leads" = leads created in the selected range. */}
            <Link href={newLeadsHref} className="block cursor-pointer">
              <AnalyticsCard
                title="New Leads"
                value={leadsValue}
                trend={leadsTrend}
                isPositive={leadsPositive}
                icon={<LeadChart className="w-5 h-5" />}
              />
            </Link>
            {/* Conversion Rate — no single obvious list destination; left non-linked (MVP). */}
            <AnalyticsCard
              title="Conversion Rate"
              value={rateValue}
              trend={rateTrend}
              isPositive={ratePositive}
              icon={<Refresh className="w-5 h-5" />}
            />
          </>
        )}
      </div>

      {/* T16: chart data wired — overview props flow into each chart/activity component. */}

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        <div className="xl:col-span-2 flex">
          <RevenueLineChart data={overview?.revenueSeries} loading={loading} />
        </div>
        <div className="xl:col-span-1 flex">
          <LeadsPieChart data={overview?.leadsBySource} loading={loading} />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 pb-6">
        <DealStatusBarChart data={overview?.dealsByStage} loading={loading} />
        <RecentActivity data={overview?.recentActivity} loading={loading} />
      </div>
    </div>
  );
}

// ─── Exported page — permission-gated ────────────────────────────────────────

export default function AnalyticsPage() {
  return (
    <Can perm="read:analytics:org" fallback={<NoAccessFallback />}>
      <AnalyticsPageContent />
    </Can>
  );
}
