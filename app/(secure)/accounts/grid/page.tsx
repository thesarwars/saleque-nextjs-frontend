"use client";

import React, { useMemo, useState } from "react";
import { GridAccounts } from "@/components/modules/dashboard/AccountsComponent/GridAccounts";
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
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const accountTabs: TabOption<"list" | "grid">[] = [
  { id: "list", label: "List", icon: <ListIcon /> },
  { id: "grid", label: "Grid", icon: <GridIcon /> },
];

const PAGE_SIZE = 50;

const AccountsGridPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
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
  }), [activeFilters.status, activeFilters.industry, activeFilters.segment, debouncedSearch]);

  const { accounts, total, hasMore, loading, loadingMore, loadMore } =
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
        <PageTabsComponent
          tabs={accountTabs}
          activeTab="grid"
          onTabChange={(tab) => router.push(`/accounts/${tab}`)}
        />

        <PageActionToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onRefresh={() => {
            setSearchQuery("");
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

      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground text-sm">
            Loading accounts...
          </div>
        ) : (
          <>
            <GridAccounts accounts={filteredAccounts} />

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

export default AccountsGridPage;
