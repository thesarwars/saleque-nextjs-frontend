"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { TasksKanbanTab } from "@/components/modules/dashboard/TasksComponent/TasksKanbanTab";
import {
  TasksFilterDropdownItems,
  EMPTY_TASK_FILTERS,
} from "@/components/modules/dashboard/TasksComponent/TasksFilterDropdown";
import type { TaskActiveFilters } from "@/components/modules/dashboard/TasksComponent/TasksFilterDropdown";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import KanbanViewIcon from "@/public/assets/saleque-icons/KanbanView";
import ListIcon from "@/public/assets/saleque-icons/List";
import FilterTag from "@/components/shared/FilterTag";
import type { TasksColumnFilters } from "@/components/modules/dashboard/TasksComponent/TasksKanbanColumn";

const taskTabs: TabOption<"grid" | "list">[] = [
  { id: "grid", label: "Grid", icon: <KanbanViewIcon /> },
  { id: "list", label: "List", icon: <ListIcon /> },
];

const TasksGridPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<TaskActiveFilters>(EMPTY_TASK_FILTERS);

  const handleFilterChange = (updates: Partial<TaskActiveFilters>) => {
    setActiveFilters((prev) => ({ ...prev, ...updates }));
  };

  const handleFilterRemove = (key: string) => {
    setActiveFilters((prev) => ({ ...prev, [key]: "" }));
  };

  const isAnyFilterActive = Object.values(activeFilters).some((v) => v);

  const activeFilterTags = [
    activeFilters.stageId ? { key: "stageId", label: `Stage: (filtered)` } : null,
    activeFilters.priority ? { key: "priority", label: `Priority: ${activeFilters.priority}` } : null,
    activeFilters.assigneeUserId ? { key: "assigneeUserId", label: "Assignee: (filtered)" } : null,
    activeFilters.dueDateFrom || activeFilters.dueDateTo
      ? { key: "dueDateFrom", label: "Due Date: range" }
      : null,
    activeFilters.parentKind ? { key: "parentKind", label: `Parent: ${activeFilters.parentKind}` } : null,
  ].filter((f): f is { key: string; label: string } => f !== null);

  // Map the extended page filter shape to the column filter shape passed to the board
  const columnFilters: TasksColumnFilters = {
    priority: activeFilters.priority || undefined,
    assigneeUserId: activeFilters.assigneeUserId || undefined,
    dueDateFrom: activeFilters.dueDateFrom || undefined,
    dueDateTo: activeFilters.dueDateTo || undefined,
    parentKind: activeFilters.parentKind || undefined,
    parentId: activeFilters.parentId || undefined,
    stageId: activeFilters.stageId || undefined,
  };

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
            setActiveFilters(EMPTY_TASK_FILTERS);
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
            <ReuseableFilterDropdown isActive={isAnyFilterActive}>
              <TasksFilterDropdownItems
                onFilterChange={handleFilterChange}
                activeFilters={activeFilters}
              />
            </ReuseableFilterDropdown>
          }
        />
      </div>

      {/* Kanban area */}
      <div className="flex-1 min-h-0">
        <TasksKanbanTab
          searchQuery={searchQuery}
          activeFilters={columnFilters}
        />
      </div>
    </div>
  );
};

export default TasksGridPage;
