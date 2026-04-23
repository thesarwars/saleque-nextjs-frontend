"use client";

import React, { useState, useMemo } from "react";
import { accountsData } from "@/components/modules/dashboard/AccountsComponent/AccountsDemoData";
import { AccountsTable } from "@/components/modules/dashboard/AccountsComponent/AccountsTable";
import { FilterDropdownItems } from "@/components/modules/dashboard/AccountsComponent/FilterDropdown";
import useDebounce from "@/hooks/useDebounce";
import FilterTag from "@/components/shared/FilterTag";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";

import { useRouter } from "next/navigation";
import ListIcon from "@/public/assets/saleque-icons/List";
import GridIcon from "@/public/assets/saleque-icons/Grid";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";

const accountTabs: TabOption<"list" | "grid">[] = [
  { id: "list", label: "List", icon: <ListIcon /> },
  { id: "grid", label: "Grid", icon: <GridIcon /> },
];

const AccountsListPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({
    status: "",
    industry: "",
    segment: "",
    region: "",
  });
  const debouncedSearch = useDebounce(searchQuery, 400);

  const handleFilterChange = (type: "status" | "industry" | "segment" | "region", value: string) => {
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
  ].filter((f) => f.label);

  const filteredAccounts = useMemo(() => {
    return accountsData.filter((account) => {
      const matchSearch =
        account.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        account.industry.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        account.region.toLowerCase().includes(debouncedSearch.toLowerCase());

      const matchStatus   = !activeFilters.status   || account.status   === activeFilters.status;
      const matchIndustry = !activeFilters.industry || account.industry === activeFilters.industry;
      const matchSegment  = !activeFilters.segment  || account.segment  === activeFilters.segment;
      const matchRegion   = !activeFilters.region   || account.region   === activeFilters.region;

      return matchSearch && matchStatus && matchIndustry && matchSegment && matchRegion;
    });
  }, [debouncedSearch, activeFilters]);

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      {/* Tabs and Toolbar aligned in one row on large screens */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <PageTabsComponent
          tabs={accountTabs}
          activeTab="list"
          onTabChange={(tab) => router.push(`/accounts/${tab}`)}
        />

        <PageActionToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onRefresh={() => {
            setSearchQuery("");
            setActiveFilters({ status: "", industry: "", segment: "", region: "" });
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
        <AccountsTable accounts={filteredAccounts} />
      </div>
    </div>
  );
};

export default AccountsListPage;
