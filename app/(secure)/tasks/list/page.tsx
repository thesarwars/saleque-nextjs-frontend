/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { tasksData } from "@/components/modules/dashboard/TasksComponent/TasksDemoData";
import { TasksListTab } from "@/components/modules/dashboard/TasksComponent/TasksListTab";
import { TasksFilterDropdownItems } from "@/components/modules/dashboard/TasksComponent/TasksFilterDropdown";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import KanbanViewIcon from "@/public/assets/saleque-icons/KanbanView";
import ListIcon from "@/public/assets/saleque-icons/List";
import FilterTag from "@/components/shared/FilterTag";
import useDebounce from "@/hooks/useDebounce";

const taskTabs: TabOption<"grid" | "list">[] = [
  { id: "grid", label: "Grid", icon: <KanbanViewIcon /> },
  { id: "list", label: "List", icon: <ListIcon /> },
];

const TasksListPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({
    status: "",
    priority: "",
    assignee: "",
    filter: "",
  });
  const debouncedSearch = useDebounce(searchQuery, 400);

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

  const filteredTasks = useMemo(() => {
    return tasksData.filter((task) => {
      const matchSearch =
        task.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        task.description.toLowerCase().includes(debouncedSearch.toLowerCase());

      const matchStatus = !activeFilters.status || task.status.name === activeFilters.status;
      const matchPriority = !activeFilters.priority || task.priority === activeFilters.priority;
      const matchAssignee = !activeFilters.assignee || task.assignee.name === activeFilters.assignee;

      return matchSearch && matchStatus && matchPriority && matchAssignee;
    });
  }, [debouncedSearch, activeFilters]);

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      {/* Tabs and Toolbar aligned in one row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <PageTabsComponent
          tabs={taskTabs}
          activeTab="list"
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

      {/* Scrollable List area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        <TasksListTab tasks={filteredTasks} />
      </div>
    </div>
  );
};

export default TasksListPage;