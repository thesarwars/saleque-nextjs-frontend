"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { formatPeriodLabel } from "@/lib/analytics/period";
import { toast } from "sonner";
import { listDeals } from "@/lib/deal/api";
import { listPipelines } from "@/lib/pipeline/api";
import type { Deal } from "@/lib/deal/types";
import type { PipelineStatus } from "@/lib/pipeline/types";
import { DealsListTab } from "@/components/modules/dashboard/DealsComponent/DealsListTab";
import type { DealSortState } from "@/components/modules/dashboard/DealsComponent/DealsListTab";
import {
  DealsFilterDropdownItems,
  type DealsFilterState,
  type DealsFilterKey,
} from "@/components/modules/dashboard/DealsComponent/DealsFilterDropdown";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import KanbanViewIcon from "@/public/assets/saleque-icons/KanbanView";
import ListIcon from "@/public/assets/saleque-icons/List";
import FilterTag from "@/components/shared/FilterTag";
import useDebounce from "@/hooks/useDebounce";
import { CsvImportExportButton } from "@/components/modules/csv/CsvImportExportButton";

// ─── Constants ────────────────────────────────────────────────────────────────

const dealTabs: TabOption<"grid" | "list">[] = [
  { id: "grid", label: "Grid", icon: <KanbanViewIcon /> },
  { id: "list", label: "List", icon: <ListIcon /> },
];

const PAGE_SIZE = 25;

const EMPTY_FILTERS: DealsFilterState = {
  stage: "",
  pipeline: "",
  owner: "",
  priority: "",
  source: "",
  tag: "",
  closeDateFrom: "",
  closeDateTo: "",
};

// ─── Page ─────────────────────────────────────────────────────────────────────

const DealsListPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<DealsFilterState>(EMPTY_FILTERS);
  const [sort, setSort] = useState<DealSortState>({ key: "updated_at", dir: "desc" });

  // Analytics "Deals Closed" drill-down: won-in-range, seeded from the URL and
  // shown as a removable chip. Kept out of DealsFilterState so it doesn't touch
  // the filter dropdown; it only feeds the fetch + the pill.
  const [period, setPeriod] = useState<{ from: string; to: string } | null>(() => {
    const from = searchParams.get("won_from");
    const to = searchParams.get("won_to");
    return from && to ? { from, to } : null;
  });

  const debouncedSearch = useDebounce(searchQuery, 400);

  // ── Load pipeline stages for the stage badge + inline stage dropdown ───────

  const [allStages, setAllStages] = useState<PipelineStatus[]>([]);

  useEffect(() => {
    listPipelines("deal")
      .then((pipelines) => {
        setAllStages(pipelines.flatMap((p) => p.statuses));
      })
      .catch(() => {
        // non-fatal — stage badge will show ID fallback
      });
  }, []);

  // ── Fetch key encodes every filter + search + sort ─────────────────────────

  const fetchKey = useMemo(
    () =>
      JSON.stringify({
        q: debouncedSearch,
        stage_id: activeFilters.stage,
        pipeline_id: activeFilters.pipeline,
        owner_user_id: activeFilters.owner,
        priority: activeFilters.priority,
        source: activeFilters.source,
        tag: activeFilters.tag,
        close_date_from: activeFilters.closeDateFrom,
        close_date_to: activeFilters.closeDateTo,
      }),
    [debouncedSearch, activeFilters]
  );

  // ── Cursor pagination (STORY-018 parity) ────────────────────────────────────
  // The backend GET /deals returns an opaque next_cursor; we accumulate pages and
  // expose a "Load more". Changing any filter/search (fetchKey) or a refresh tick
  // resets back to page 1.

  const [deals, setDeals] = useState<Deal[]>([]);
  const [total, setTotal] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  // Build query params from the current filters/search for a given cursor.
  const buildParams = useCallback(
    (cursor?: string) => ({
      q: debouncedSearch || undefined,
      stage_id: activeFilters.stage || undefined,
      pipeline_id: activeFilters.pipeline || undefined,
      owner_user_id: activeFilters.owner || undefined,
      priority: activeFilters.priority || undefined,
      source: activeFilters.source || undefined,
      tag: activeFilters.tag || undefined,
      close_date_from: activeFilters.closeDateFrom || undefined,
      close_date_to: activeFilters.closeDateTo || undefined,
      won_from: period?.from,
      won_to: period?.to,
      cursor,
      limit: PAGE_SIZE,
    }),
    [debouncedSearch, activeFilters, period]
  );

  // First page — refetched whenever the filters/search change or a refresh fires.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    listDeals(buildParams())
      .then((res) => {
        if (cancelled) return;
        setDeals(res.items);
        setNextCursor(res.nextCursor);
        setTotal(res.total);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setDeals([]);
        setNextCursor(null);
        setTotal(0);
        setLoading(false);
        toast.error(err instanceof Error ? err.message : "Failed to load deals");
      });
    return () => {
      cancelled = true;
    };
    // fetchKey encodes every filter/search input that buildParams reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchKey, reloadTick]);

  const loadMore = useCallback(() => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    listDeals(buildParams(nextCursor))
      .then((res) => {
        setDeals((prev) => [...prev, ...res.items]);
        setNextCursor(res.nextCursor);
        setTotal(res.total);
        setLoadingMore(false);
      })
      .catch((err) => {
        setLoadingMore(false);
        toast.error(err instanceof Error ? err.message : "Failed to load more deals");
      });
  }, [nextCursor, loadingMore, buildParams]);

  // ── Filter handlers ────────────────────────────────────────────────────────

  const handleFilterChange = useCallback((key: DealsFilterKey, value: string) => {
    setActiveFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleFilterRemove = useCallback((key: string) => {
    if (key === "period") {
      setPeriod(null);
      return;
    }
    setActiveFilters((prev) => ({ ...prev, [key]: "" }));
  }, []);

  const handleReset = useCallback(() => {
    setSearchQuery("");
    setActiveFilters(EMPTY_FILTERS);
    setPeriod(null);
    setSort({ key: "updated_at", dir: "desc" });
  }, []);

  // ── Active filter pills ────────────────────────────────────────────────────

  const activeFilterTags = useMemo(() => {
    return [
      { key: "pipeline",    label: activeFilters.pipeline    ? `Pipeline: ${activeFilters.pipeline.slice(0, 6)}…` : "" },
      { key: "stage",       label: activeFilters.stage       ? `Stage: ${allStages.find((s) => s.id === activeFilters.stage)?.name ?? activeFilters.stage.slice(0, 6) + "…"}` : "" },
      { key: "priority",    label: activeFilters.priority    ? `Priority: ${activeFilters.priority}` : "" },
      { key: "source",      label: activeFilters.source      ? `Source: ${activeFilters.source}` : "" },
      { key: "tag",         label: activeFilters.tag         ? "Tag" : "" },
      { key: "closeDateFrom", label: activeFilters.closeDateFrom ? `From: ${activeFilters.closeDateFrom}` : "" },
      { key: "closeDateTo",   label: activeFilters.closeDateTo   ? `To: ${activeFilters.closeDateTo}` : "" },
      { key: "period",        label: period ? `Won: ${formatPeriodLabel(period.from, period.to)}` : "" },
    ].filter((f) => f.label);
  }, [activeFilters, allStages, period]);

  const isFiltered = activeFilterTags.length > 0;

  // ── Callback when a stage change resolves (trigger background refetch) ───────

  const handleDealUpdated = useCallback(() => {
    // The list tab already merged locally; reload page 1 so the server state is
    // consistent after navigation / refresh.
    setReloadTick((t) => t + 1);
  }, []);

  // ── Reload when a deal is created/edited elsewhere (the layout's "Add Deal"
  //    modal dispatches `data-refresh`) or the workspace switches. ─────────────

  useEffect(() => {
    const onRefresh = () => setReloadTick((t) => t + 1);
    window.addEventListener("data-refresh", onRefresh);
    window.addEventListener("workspace-switched", onRefresh);
    return () => {
      window.removeEventListener("data-refresh", onRefresh);
      window.removeEventListener("workspace-switched", onRefresh);
    };
  }, []);

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      {/* Tabs + Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <PageTabsComponent
          tabs={dealTabs}
          activeTab="list"
          onTabChange={(tab) => router.push(`/deals/${tab}`)}
        />

        <div className="flex items-center gap-3">
          <CsvImportExportButton
            recordType="deals"
            onImportSuccess={() => setReloadTick((t) => t + 1)}
          />

          {/* Sort selector */}
          <select
            value={`${sort.key}:${sort.dir}`}
            onChange={(e) => {
              const [key, dir] = e.target.value.split(":") as [DealSortState["key"], DealSortState["dir"]];
              setSort({ key, dir });
            }}
            aria-label="Sort deals"
            className="h-9 px-3 rounded-lg border border-border dark:border-white/10 bg-white dark:bg-[#1c1c1b] text-xs font-semibold text-foreground dark:text-white outline-none cursor-pointer"
          >
            <option value="updated_at:desc">Latest updated</option>
            <option value="updated_at:asc">Oldest updated</option>
            <option value="amount:desc">Amount (high → low)</option>
            <option value="amount:asc">Amount (low → high)</option>
            <option value="close_date:asc">Close date (soonest)</option>
            <option value="close_date:desc">Close date (latest)</option>
          </select>

          <PageActionToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onRefresh={handleReset}
            searchPlaceholder="Search deals…"
            filterTags={activeFilterTags.map((f) => (
              <FilterTag
                key={f.key}
                filterKey={f.key}
                label={f.label}
                onRemove={handleFilterRemove}
              />
            ))}
            filterTrigger={
              <ReuseableFilterDropdown isActive={isFiltered}>
                <DealsFilterDropdownItems
                  onFilterChange={handleFilterChange}
                  activeFilters={activeFilters}
                />
              </ReuseableFilterDropdown>
            }
          />
        </div>
      </div>

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground text-sm">
            Loading deals…
          </div>
        ) : deals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-medium">No deals found.</p>
            {isFiltered && (
              <button
                onClick={handleReset}
                className="mt-2 text-xs text-blue-500 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <DealsListTab
              deals={deals}
              stages={allStages}
              sort={sort}
              onSortChange={setSort}
              onDealUpdated={handleDealUpdated}
            />

            {/* Pagination footer */}
            <div className="flex flex-col items-center gap-2 py-6">
              <p className="text-xs text-muted-foreground">
                Showing {deals.length} of {total}
              </p>
              {nextCursor && (
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-border dark:border-white/10 text-foreground dark:text-white hover:bg-muted dark:hover:bg-white/5 transition-all disabled:opacity-50"
                >
                  {loadingMore ? "Loading…" : "Load more"}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DealsListPage;
