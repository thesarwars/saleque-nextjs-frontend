"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { dealsData } from "@/components/modules/dashboard/DealsComponent/DealsDemoData";
import { DealsListTab } from "@/components/modules/dashboard/DealsComponent/DealsListTab";
import { DealsFilterDropdownItems } from "@/components/modules/dashboard/DealsComponent/DealsFilterDropdown";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import KanbanViewIcon from "@/public/assets/saleque-icons/KanbanView";
import ListIcon from "@/public/assets/saleque-icons/List";
import FilterTag from "@/components/shared/FilterTag";
import useDebounce from "@/hooks/useDebounce";

const dealTabs: TabOption<"grid" | "list">[] = [
  { id: "grid", label: "Grid", icon: <KanbanViewIcon /> },
  { id: "list", label: "List", icon: <ListIcon /> },
];

const DealsListPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({
    stage: "",
    priority: "",
    source: "",
    tag: "",
  });
  const debouncedSearch = useDebounce(searchQuery, 400);

  const handleFilterChange = (type: "stage" | "priority" | "source" | "tag", value: string) => {
    setActiveFilters((prev) => ({ ...prev, [type]: value }));
  };

  const handleFilterRemove = (key: string) => {
    setActiveFilters((prev) => ({ ...prev, [key]: "" }));
  };

  const activeFilterTags = [
    { key: "stage",    label: activeFilters.stage },
    { key: "priority", label: activeFilters.priority },
    { key: "source",   label: activeFilters.source },
    { key: "tag",      label: activeFilters.tag },
  ].filter((f) => f.label);

  const filteredDeals = useMemo(() => {
    return dealsData.filter((deal) => {
      const matchSearch =
        deal.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        deal.company.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        deal.contactEmail.toLowerCase().includes(debouncedSearch.toLowerCase());

      const matchStage = !activeFilters.stage || deal.stage.name === activeFilters.stage;
      const matchPriority = !activeFilters.priority || deal.priority === activeFilters.priority;

      return matchSearch && matchStage && matchPriority;
    });
  }, [debouncedSearch, activeFilters]);

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      {/* Tabs and Toolbar aligned in one row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <PageTabsComponent
          tabs={dealTabs}
          activeTab="list"
          onTabChange={(tab) => router.push(`/deals/${tab}`)}
        />

        <PageActionToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onRefresh={() => {
            setSearchQuery("");
            setActiveFilters({ stage: "", priority: "", source: "", tag: "" });
          }}
          filterTags={activeFilterTags.map((f) => (
            <FilterTag
              key={f.key}
              filterKey={f.key}
              label={f.label}
              onRemove={handleFilterRemove}
            />
          ))}
          filterTrigger={
            <ReuseableFilterDropdown isActive={Object.values(activeFilters).some((v) => v)}>
              <DealsFilterDropdownItems onFilterChange={handleFilterChange} activeFilters={activeFilters} />
            </ReuseableFilterDropdown>
          }
        />
      </div>

      {/* Scrollable List area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        <DealsListTab deals={filteredDeals} />
      </div>
    </div>
  );
};

export default DealsListPage;
