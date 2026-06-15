/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { TasksKanbanTab } from "@/components/modules/dashboard/TasksComponent/TasksKanbanTab";
import { TasksFilterDropdownItems } from "@/components/modules/dashboard/TasksComponent/TasksFilterDropdown";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import KanbanViewIcon from "@/public/assets/saleque-icons/KanbanView";
import ListIcon from "@/public/assets/saleque-icons/List";
import FilterTag from "@/components/shared/FilterTag";

const taskTabs: TabOption<"grid" | "list">[] = [
  { id: "grid", label: "Grid", icon: <KanbanViewIcon /> },
  { id: "list", label: "List", icon: <ListIcon /> },
];

const TasksGridPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({
    status: "",
    priority: "",
    assignee: "",
    filter: "",
  });

  const handleFilterChange = (type: string, value: string) => {
    setActiveFilters((prev) => ({ ...prev, [type]: value }));
  };

  const handleFilterRemove = (key: string) => {
    setActiveFilters((prev) => ({ ...prev, [key]: "" }));
  };

  const activeFilterTags = [
    { key: "status", label: activeFilters.status },
    { key: "priority", label: activeFilters.priority },
    { key: "assignee", label: activeFilters.assignee },
    { key: "filter", label: activeFilters.filter },
  ].filter((f) => f.label);

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      {/* Tabs and Toolbar aligned in one row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <PageTabsComponent
          tabs={taskTabs}
          activeTab="grid"
          onTabChange={(tab) => router.push(`/tasks/${tab}`)}
        />

        <PageActionToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onRefresh={() => {
            setSearchQuery("");
            setActiveFilters({ status: "", priority: "", assignee: "", filter: "" });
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
              <TasksFilterDropdownItems onFilterChange={handleFilterChange as any} activeFilters={activeFilters} />
            </ReuseableFilterDropdown>
          }
        />
      </div>

      {/* Kanban area */}
      <div className="flex-1 min-h-0">
        <TasksKanbanTab
          searchQuery={searchQuery}
          activeFilters={{ priority: activeFilters.priority }}
        />
      </div>
    </div>
  );
};

export default TasksGridPage;