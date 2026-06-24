"use client";

import React, { useMemo, useState } from "react";
import { GridAccounts } from "@/components/modules/dashboard/AccountsComponent/GridAccounts";
import { FilterDropdownItems } from "@/components/modules/dashboard/AccountsComponent/FilterDropdown";
import useDebounce from "@/hooks/useDebounce";
import { useAsyncData } from "@/hooks/useAsyncData";
import FilterTag from "@/components/shared/FilterTag";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { useRouter } from "next/navigation";
import ListIcon from "@/public/assets/saleque-icons/List";
import GridIcon from "@/public/assets/saleque-icons/Grid";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import { listAccounts } from "@/lib/account/api";
import type { Account } from "@/lib/account/types";
import { toast } from "sonner";

const accountTabs: TabOption<"list" | "grid">[] = [
  { id: "list", label: "List", icon: <ListIcon /> },
  { id: "grid", label: "Grid", icon: <GridIcon /> },
];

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

  const { data, loading } = useAsyncData(
    () => listAccounts(query),
    JSON.stringify(query),
    (err) => toast.error(err instanceof Error ? err.message : "Failed to load accounts")
  );
  const accounts: Account[] = useMemo(() => data?.items ?? [], [data]);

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
          <GridAccounts accounts={filteredAccounts} />
        )}
      </div>
    </div>
  );
};

export default AccountsGridPage;
