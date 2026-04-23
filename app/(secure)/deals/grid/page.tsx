"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { DealsKanbanTab } from "@/components/modules/dashboard/DealsComponent/DealsKanbanTab";
import { DealsFilterDropdownItems } from "@/components/modules/dashboard/DealsComponent/DealsFilterDropdown";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import KanbanViewIcon from "@/public/assets/saleque-icons/KanbanView";
import ListIcon from "@/public/assets/saleque-icons/List";
import FilterTag from "@/components/shared/FilterTag";

const dealTabs: TabOption<"grid" | "list">[] = [
  { id: "grid", label: "Grid", icon: <KanbanViewIcon /> },
  { id: "list", label: "List", icon: <ListIcon /> },
];

const DealsGridPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({
    stage: "",
    priority: "",
    source: "",
    tag: "",
  });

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

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      {/* Tabs and Toolbar aligned in one row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <PageTabsComponent
          tabs={dealTabs}
          activeTab="grid"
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

      {/* Kanban area */}
      <div className="flex-1 min-h-0 ">
        <DealsKanbanTab searchQuery={searchQuery} activeFilters={activeFilters} />
      </div>
    </div>
  );
};

export default DealsGridPage;
