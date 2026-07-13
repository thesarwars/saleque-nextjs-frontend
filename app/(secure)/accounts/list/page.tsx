"use client";

import React, { useMemo, useState } from "react";
import { AccountsTable } from "@/components/modules/dashboard/AccountsComponent/AccountsTable";
import { FilterDropdownItems } from "@/components/modules/dashboard/AccountsComponent/FilterDropdown";
import useDebounce from "@/hooks/useDebounce";
import { useAccountsPagination } from "@/hooks/useAccountsPagination";
import FilterTag from "@/components/shared/FilterTag";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { useRouter } from "next/navigation";
import ListIcon from "@/public/assets/saleque-icons/List";
import GridIcon from "@/public/assets/saleque-icons/Grid";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import { CsvImportExportButton } from "@/components/modules/csv/CsvImportExportButton";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const accountTabs: TabOption<"list" | "grid">[] = [
  { id: "list", label: "List", icon: <ListIcon /> },
  { id: "grid", label: "Grid", icon: <GridIcon /> },
];

const sortOptions = [
  { value: "updated_at", label: "Latest updated" },
  { value: "name", label: "Name (A–Z)" },
  { value: "last_activity", label: "Last activity" },
] as const;

type SortValue = (typeof sortOptions)[number]["value"];

const PAGE_SIZE = 50;

const AccountsListPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useState<SortValue>("updated_at");
  const [activeFilters, setActiveFilters] = useState({
    status: "",
    industry: "",
    segment: "",
    region: "",
    tag: "",
  });
  const debouncedSearch = useDebounce(searchQuery, 400);

  const query = useMemo(() => ({
    status: activeFilters.status || undefined,
    industry: activeFilters.industry || undefined,
    segment: activeFilters.segment || undefined,
    q: debouncedSearch || undefined,
    sort,
  }), [activeFilters.status, activeFilters.industry, activeFilters.segment, debouncedSearch, sort]);

  const { accounts, total, hasMore, loading, loadingMore, refetch, loadMore } =
    useAccountsPagination(query, PAGE_SIZE);

  const handleFilterChange = (type: "status" | "industry" | "segment" | "region" | "tag", value: string) => {
    setActiveFilters((prev) => ({ ...prev, [type]: value }));
  };

  const handleFilterRemove = (key: string) => {
    setActiveFilters((prev) => ({ ...prev, [key]: "" }));
  };

  const activeFilterTags = [
    { key: "status",   label: activeFilters.status },
    { key: "industry", label: activeFilters.industry },
    { key: "segment",  label: activeFilters.segment },
    { key: "region",   label: activeFilters.region },
    { key: "tag",      label: activeFilters.tag },
  ].filter((f) => f.label);

  // Region and tag aren't API list filters; apply them client-side
  const filteredAccounts = useMemo(() => {
    return accounts.filter((a) => {
      if (activeFilters.region && a.region !== activeFilters.region) return false;
      if (activeFilters.tag && !a.tags.includes(activeFilters.tag)) return false;
      return true;
    });
  }, [accounts, activeFilters.region, activeFilters.tag]);

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      {/* Tabs and Toolbar aligned in one row on large screens */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <div className="flex items-center gap-3">
          <PageTabsComponent
            tabs={accountTabs}
            activeTab="list"
            onTabChange={(tab) => router.push(`/accounts/${tab}`)}
          />
          {!loading && total > 0 && (
            <span className="text-xs text-muted-foreground bg-muted/40 dark:bg-white/5 border border-border/50 dark:border-white/10 px-2.5 py-1 rounded-full font-medium">
              {total.toLocaleString()} total
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <CsvImportExportButton recordType="accounts" onImportSuccess={refetch} />

          {/* Sort selector */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortValue)}
            aria-label="Sort accounts"
            className="h-9 px-3 rounded-lg border border-border dark:border-white/10 bg-white dark:bg-[#1c1c1b] text-xs font-semibold text-foreground dark:text-white outline-none cursor-pointer"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

        <PageActionToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onRefresh={() => {
            setSearchQuery("");
            setSort("updated_at");
            setActiveFilters({ status: "", industry: "", segment: "", region: "", tag: "" });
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

      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground text-sm">
            Loading accounts...
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-medium">No accounts found.</p>
          </div>
        ) : (
          <>
            <AccountsTable accounts={filteredAccounts} onRefresh={refetch} />

            {/* Pagination footer */}
            <div className="flex flex-col items-center gap-3 py-6">
              <p className="text-xs text-muted-foreground">
                Showing <span className="font-medium text-foreground dark:text-white">{filteredAccounts.length}</span>
                {" "}of{" "}
                <span className="font-medium text-foreground dark:text-white">{total}</span> accounts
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

export default AccountsListPage;
