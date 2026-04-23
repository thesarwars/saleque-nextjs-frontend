"use client";

import React, { useState, useMemo } from "react";
import { leadsData } from "@/components/modules/dashboard/LeadsComponent/LeadsDemoData";
import { LeadsTable } from "@/components/modules/dashboard/LeadsComponent/LeadsTable";
import { FilterDropdownItems } from "@/components/modules/dashboard/LeadsComponent/FilterDropdown";
import useDebounce from "@/hooks/useDebounce";
import FilterTag from "@/components/shared/FilterTag";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";

import { useRouter } from "next/navigation";
import ListIcon from "@/public/assets/saleque-icons/List";
import GridIcon from "@/public/assets/saleque-icons/Grid";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";

const leadTabs: TabOption<"list" | "grid">[] = [
  { id: "list", label: "List", icon: <ListIcon /> },
  { id: "grid", label: "Grid", icon: <GridIcon /> },
];

const LeadsListPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({
    status: "",
    source: "",
    tag: "",
  });
  const debouncedSearch = useDebounce(searchQuery, 400);

  const handleFilterChange = (type: "status" | "source" | "tag", value: string) => {
    setActiveFilters((prev) => ({ ...prev, [type]: value }));
  };

  const handleFilterRemove = (key: string) => {
    setActiveFilters((prev) => ({ ...prev, [key]: "" }));
  };

  const activeFilterTags = [
    { key: "status", label: activeFilters.status },
    { key: "source", label: activeFilters.source },
    { key: "tag",    label: activeFilters.tag },
  ].filter((f) => f.label);

  const filteredLeads = useMemo(() => {
    return leadsData.filter((lead) => {
      const matchSearch =
        lead.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        lead.company.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        lead.email.toLowerCase().includes(debouncedSearch.toLowerCase());

      const matchStatus = !activeFilters.status || lead.status === activeFilters.status;
      const matchSource = !activeFilters.source || lead.source === activeFilters.source;
      const matchTag    = !activeFilters.tag    || lead.tags.includes(activeFilters.tag);

      return matchSearch && matchStatus && matchSource && matchTag;
    });
  }, [debouncedSearch, activeFilters]);

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      {/* Tabs and Toolbar aligned in one row on large screens */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <PageTabsComponent
          tabs={leadTabs}
          activeTab="list"
          onTabChange={(tab) => router.push(`/leads/${tab}`)}
        />

        <PageActionToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onRefresh={() => {
            setSearchQuery("");
            setActiveFilters({ status: "", source: "", tag: "" });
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
              <FilterDropdownItems onFilterChange={handleFilterChange} activeFilters={activeFilters} />
            </ReuseableFilterDropdown>
          }
        />
      </div>

      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        <LeadsTable leads={filteredLeads} />
      </div>
    </div>
  );
};

export default LeadsListPage;
