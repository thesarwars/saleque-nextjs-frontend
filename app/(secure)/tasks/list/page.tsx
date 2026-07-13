/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTasksPage } from "@/hooks/useTasksPage";
import type { PipelineStatus } from "@/lib/pipeline/types";
import { listPipelines } from "@/lib/pipeline/api";
import { TasksListTab } from "@/components/modules/dashboard/TasksComponent/TasksListTab";
import { TasksFilterDropdownItems } from "@/components/modules/dashboard/TasksComponent/TasksFilterDropdown";
import { PageActionToolbar } from "@/components/shared/CommonPageComponent/PageActionToolbar";
import { ReuseableFilterDropdown } from "@/components/shared/CommonPageComponent/ReuseableFilterDropdown";
import { PageTabsComponent, TabOption } from "@/components/shared/CommonPageComponent/PageTabsComponent";
import NumberedPagination from "@/components/shared/NumberedPagination";
import KanbanViewIcon from "@/public/assets/saleque-icons/KanbanView";
import ListIcon from "@/public/assets/saleque-icons/List";
import FilterTag from "@/components/shared/FilterTag";
import useDebounce from "@/hooks/useDebounce";

const taskTabs: TabOption<"grid" | "list">[] = [
  { id: "grid", label: "Grid", icon: <KanbanViewIcon /> },
  { id: "list", label: "List", icon: <ListIcon /> },
];

const PAGE_SIZE = 25;

interface TaskFilters {
  status: string; // stage name (resolved to stage_id server-side below)
  priority: string; // server-side
  assignee: string; // reserved (not yet wired to a user picker)
  filter: string;
}

const EMPTY_FILTERS: TaskFilters = { status: "", priority: "", assignee: "", filter: "" };

const TasksListPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<TaskFilters>(EMPTY_FILTERS);
  const debouncedSearch = useDebounce(searchQuery, 400);

  // ── Stages for the status badge + inline stage dropdown ──────────────────────
  const [stages, setStages] = useState<PipelineStatus[]>([]);
  useEffect(() => {
    listPipelines("task")
      .then((pipelines) => setStages(pipelines.flatMap((p) => p.statuses)))
      .catch(() => {
        /* non-fatal — stage dropdown falls back to ids */
      });
  }, []);

  // Status filtering is server-side (by id), so map the selected stage name to
  // its id (mirrors the leads tag-name → tagId resolution).
  const stageIdByName = useMemo(() => {
    const m = new Map<string, string>();
    stages.forEach((s) => m.set(s.name, s.id));
    return m;
  }, [stages]);

  const filters = useMemo(
    () => ({
      stage_id: activeFilters.status ? stageIdByName.get(activeFilters.status) : undefined,
      priority: activeFilters.priority || undefined,
      q: debouncedSearch || undefined,
    }),
    [activeFilters.status, activeFilters.priority, stageIdByName, debouncedSearch]
  );

  const { tasks, total, page, totalPages, loading, setPage, refetch } =
    useTasksPage(filters, PAGE_SIZE);

  // Row range shown for the current page, e.g. "26–50 of 214".
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  // Force a fresh reload after a background change (inline stage edit,
  // cross-tab data-refresh, workspace switch). Mirrors useDealsPage's page.
  const reloadFromStart = useCallback(() => {
    if (page !== 1) setPage(1);
    else refetch();
  }, [page, setPage, refetch]);

  useEffect(() => {
    window.addEventListener("data-refresh", reloadFromStart);
    window.addEventListener("workspace-switched", reloadFromStart);
    return () => {
      window.removeEventListener("data-refresh", reloadFromStart);
      window.removeEventListener("workspace-switched", reloadFromStart);
    };
  }, [reloadFromStart]);

  const handleFilterChange = (type: string, value: string) => {
    setActiveFilters((prev) => ({ ...prev, [type]: value }));
  };
  const handleFilterRemove = (key: string) => {
    setActiveFilters((prev) => ({ ...prev, [key]: "" }));
  };

  const activeFilterTags = [
    { key: "status", label: activeFilters.status },
    { key: "priority", label: activeFilters.priority ? `Priority: ${activeFilters.priority}` : "" },
    { key: "assignee", label: activeFilters.assignee },
  ].filter((f) => f.label);

  return (
    <div className="h-full flex flex-col overflow-hidden p-4 lg:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 shrink-0">
        <PageTabsComponent
          tabs={taskTabs}
          activeTab="list"
          onTabChange={(tab) => router.push(`/tasks/${tab}`)}
        />

        <PageActionToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search tasks…"
          onRefresh={() => {
            setSearchQuery("");
            setActiveFilters(EMPTY_FILTERS);
          }}
          filterTags={activeFilterTags.map((f) => (
            <FilterTag key={f.key} filterKey={f.key} label={f.label} onRemove={handleFilterRemove} />
          ))}
          filterTrigger={
            <ReuseableFilterDropdown isActive={Object.values(activeFilters).some((v) => v)}>
              <TasksFilterDropdownItems
                onFilterChange={handleFilterChange as any}
                activeFilters={activeFilters}
              />
            </ReuseableFilterDropdown>
          }
        />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground text-sm">
            Loading tasks…
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-medium">No tasks found.</p>
          </div>
        ) : (
          <>
            <TasksListTab
              tasks={tasks}
              stages={stages}
              onTaskUpdated={reloadFromStart}
            />

            {/* Pagination footer */}
            <div className="flex flex-col items-center gap-3 py-6">
              <NumberedPagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
                disabled={loading}
              />
              <p className="text-xs text-muted-foreground">
                Showing{" "}
                <span className="font-medium text-foreground dark:text-white">{rangeStart.toLocaleString()}</span>
                –<span className="font-medium text-foreground dark:text-white">{rangeEnd.toLocaleString()}</span>
                {" "}of{" "}
                <span className="font-medium text-foreground dark:text-white">{total.toLocaleString()}</span> tasks
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TasksListPage;
