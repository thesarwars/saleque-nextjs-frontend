"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LeadsTable } from "@/components/modules/dashboard/LeadsComponent/LeadsTable";
import { FilterDropdownItems } from "@/components/modules/dashboard/LeadsComponent/FilterDropdown";
import useDebounce from "@/hooks/useDebounce";
import { useLeadsPage } from "@/hooks/useLeadsPage";
import FilterTag from "@/components/shared/FilterTag";
import NumberedPagination from "@/components/shared/NumberedPagination";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { useRouter, useSearchParams } from "next/navigation";
import { formatPeriodLabel } from "@/lib/analytics/period";
import { listTags } from "@/lib/tag/api";
import ListIcon from "@/public/assets/saleque-icons/List";
import GridIcon from "@/public/assets/saleque-icons/Grid";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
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

  // Tag filtering is server-side (by id), so map the selected tag name to its id.
  // Names are unique per workspace, so the map is unambiguous.
  const [tagNameToId, setTagNameToId] = useState<Record<string, string>>({});
  useEffect(() => {
    listTags({ limit: 200 })
      .then((res) => {
        const map: Record<string, string> = {};
        for (const t of res.items) map[t.name] = t.id;
        setTagNameToId(map);
      })
      .catch(() => {});
  }, []);

  const filters = useMemo(() => ({
    status: activeFilters.status || undefined,
    source: activeFilters.source || undefined,
    tagId: activeFilters.tag ? tagNameToId[activeFilters.tag] : undefined,
    q: debouncedSearch || undefined,
    sort,
    createdFrom: period?.from,
    createdTo: period?.to,
  }), [activeFilters.status, activeFilters.source, activeFilters.tag, tagNameToId, debouncedSearch, sort, period]);

  const { leads, total, page, totalPages, loading, setPage, refetch } =
    useLeadsPage(filters, pageSize);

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

  // Row range shown for the current page, e.g. "51–100 of 1,579".
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, total);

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
        ) : leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-medium">No leads found.</p>
          </div>
        ) : (
          <>
            <LeadsTable leads={leads} onRefresh={refetch} />

            {/* Pagination footer */}
            <div className="flex flex-col items-center gap-3 py-6">
              <NumberedPagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground">
                Showing{" "}
                <span className="font-medium text-foreground dark:text-white">{rangeStart.toLocaleString()}</span>
                –<span className="font-medium text-foreground dark:text-white">{rangeEnd.toLocaleString()}</span>
                {" "}of{" "}
                <span className="font-medium text-foreground dark:text-white">{total.toLocaleString()}</span> leads
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LeadsListPage;
