"use client";

import React, { useMemo, useState } from "react";
import { LeadsTable } from "@/components/modules/dashboard/LeadsComponent/LeadsTable";
import { FilterDropdownItems } from "@/components/modules/dashboard/LeadsComponent/FilterDropdown";
import useDebounce from "@/hooks/useDebounce";
import { useLeadsPagination } from "@/hooks/useLeadsPagination";
import FilterTag from "@/components/shared/FilterTag";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { useRouter, useSearchParams } from "next/navigation";
import { formatPeriodLabel } from "@/lib/analytics/period";
import ListIcon from "@/public/assets/saleque-icons/List";
import GridIcon from "@/public/assets/saleque-icons/Grid";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LeadSort } from "@/lib/lead/api";

const leadTabs: TabOption<"list" | "grid">[] = [
  { id: "list", label: "List", icon: <ListIcon /> },
  { id: "grid", label: "Grid", icon: <GridIcon /> },
];

const PAGE_SIZE_OPTIONS = [50, 100, 200, 300, 500];

// Direction is fixed per key by the backend, so it is spelled out in the label.
const SORT_OPTIONS: { value: LeadSort; label: string }[] = [
  { value: "updated_at", label: "Recently updated" },
  { value: "name", label: "Name (A–Z)" },
  { value: "deal_potential", label: "Deal potential (high–low)" },
];

const LeadsListPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({ status: "", source: "", tag: "" });
  const [pageSize, setPageSize] = useState(50);
  const [sort, setSort] = useState<LeadSort>("updated_at");
  const debouncedSearch = useDebounce(searchQuery, 400);

  // Analytics "New Leads" drill-down: created-in-range, seeded from the URL and
  // shown as a removable chip. Held in state so clearing it re-fetches.
  const [period, setPeriod] = useState<{ from: string; to: string } | null>(() => {
    const from = searchParams.get("created_from");
    const to = searchParams.get("created_to");
    return from && to ? { from, to } : null;
  });

  const filters = useMemo(() => ({
    status: activeFilters.status || undefined,
    source: activeFilters.source || undefined,
    q: debouncedSearch || undefined,
    sort,
    createdFrom: period?.from,
    createdTo: period?.to,
  }), [activeFilters.status, activeFilters.source, debouncedSearch, sort, period]);

  const { leads, total, hasMore, loading, loadingMore, refetch, loadMore } =
    useLeadsPagination(filters, pageSize);

  const handleFilterChange = (type: "status" | "source" | "tag", value: string) =>
    setActiveFilters((prev) => ({ ...prev, [type]: value }));

  const handleFilterRemove = (key: string) => {
    if (key === "period") {
      setPeriod(null);
      return;
    }
    setActiveFilters((prev) => ({ ...prev, [key]: "" }));
  };

  const activeFilterTags = [
    { key: "status", label: activeFilters.status },
    { key: "source", label: activeFilters.source },
    { key: "tag", label: activeFilters.tag },
    ...(period ? [{ key: "period", label: `Created: ${formatPeriodLabel(period.from, period.to)}` }] : []),
  ].filter((f) => f.label);

  const filteredLeads = useMemo(() => {
    if (!activeFilters.tag) return leads;
    return leads.filter((l) => l.tags.includes(activeFilters.tag));
  }, [leads, activeFilters.tag]);

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <div className="flex items-center gap-3">
          <PageTabsComponent
            tabs={leadTabs}
            activeTab="list"
            onTabChange={(tab) => router.push(`/leads/${tab}`)}
          />
          {!loading && total > 0 && (
            <span className="text-xs text-muted-foreground bg-muted/40 dark:bg-white/5 border border-border/50 dark:border-white/10 px-2.5 py-1 rounded-full font-medium">
              {total.toLocaleString()} total
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground whitespace-nowrap">Sort by:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as LeadSort)}
              aria-label="Sort leads"
              className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring dark:border-white/10"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground whitespace-nowrap">Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring dark:border-white/10"
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <PageActionToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onRefresh={() => {
              setSearchQuery("");
              setActiveFilters({ status: "", source: "", tag: "" });
            }}
            filterTags={activeFilterTags.map((f) => (
              <FilterTag key={f.key} filterKey={f.key} label={f.label} onRemove={handleFilterRemove} />
            ))}
            filterTrigger={
              <ReuseableFilterDropdown isActive={Object.values(activeFilters).some((v) => v)}>
                <FilterDropdownItems onFilterChange={handleFilterChange} activeFilters={activeFilters} />
              </ReuseableFilterDropdown>
            }
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground text-sm">
            Loading leads...
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-medium">No leads found.</p>
          </div>
        ) : (
          <>
            <LeadsTable leads={filteredLeads} onRefresh={refetch} />

            {/* Pagination footer */}
            <div className="flex flex-col items-center gap-3 py-6">
              <p className="text-xs text-muted-foreground">
                Showing <span className="font-medium text-foreground dark:text-white">{filteredLeads.length}</span>
                {" "}of{" "}
                <span className="font-medium text-foreground dark:text-white">{total}</span> leads
              </p>
              {hasMore && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="h-8 px-6 dark:border-white/10"
                >
                  {loadingMore ? (
                    <><Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />Loading…</>
                  ) : (
                    "Load more"
                  )}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LeadsListPage;
