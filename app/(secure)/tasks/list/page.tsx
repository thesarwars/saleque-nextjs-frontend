/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { listTasks } from "@/lib/task/api";
import type { Task } from "@/lib/task/types";
import { listPipelines } from "@/lib/pipeline/api";
import type { PipelineStatus } from "@/lib/pipeline/types";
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

const PAGE_SIZE = 25;

interface TaskFilters {
  status: string; // stage name (client-side)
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

  // ── Fetch tasks (priority filter server-side + cursor pagination) ────────────
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const buildParams = useCallback(
    (cursor?: string) => ({
      priority: activeFilters.priority || undefined,
      cursor,
      limit: PAGE_SIZE,
    }),
    [activeFilters.priority]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    listTasks(buildParams())
      .then((res) => {
        if (cancelled) return;
        setTasks(res.items);
        setNextCursor(res.nextCursor);
        setTotal(res.total);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setTasks([]);
        setNextCursor(null);
        setTotal(0);
        setLoading(false);
        toast.error(err instanceof Error ? err.message : "Failed to load tasks");
      });
    return () => {
      cancelled = true;
    };
  }, [buildParams, reloadTick]);

  const loadMore = useCallback(() => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    listTasks(buildParams(nextCursor))
      .then((res) => {
        setTasks((prev) => [...prev, ...res.items]);
        setNextCursor(res.nextCursor);
        setTotal(res.total);
        setLoadingMore(false);
      })
      .catch((err) => {
        setLoadingMore(false);
        toast.error(err instanceof Error ? err.message : "Failed to load more tasks");
      });
  }, [nextCursor, loadingMore, buildParams]);

  // ── Reload on cross-component task create/edit ───────────────────────────────
  useEffect(() => {
    const onRefresh = () => setReloadTick((t) => t + 1);
    window.addEventListener("data-refresh", onRefresh);
    window.addEventListener("workspace-switched", onRefresh);
    return () => {
      window.removeEventListener("data-refresh", onRefresh);
      window.removeEventListener("workspace-switched", onRefresh);
    };
  }, []);

  // ── Client-side search (name) + status (stage name) refine ───────────────────
  const stageNameById = useMemo(() => {
    const m = new Map<string, string>();
    stages.forEach((s) => m.set(s.id, s.name));
    return m;
  }, [stages]);

  const visibleTasks = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    return tasks.filter((t) => {
      const matchSearch = !q || t.name.toLowerCase().includes(q);
      const matchStatus =
        !activeFilters.status || stageNameById.get(t.stageId) === activeFilters.status;
      return matchSearch && matchStatus;
    });
  }, [tasks, debouncedSearch, activeFilters.status, stageNameById]);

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
            setReloadTick((t) => t + 1);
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
        ) : visibleTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground bg-muted/5 dark:bg-white/2 rounded-xl border border-dashed border-border/50">
            <p className="text-sm font-medium">No tasks found.</p>
          </div>
        ) : (
          <>
            <TasksListTab
              tasks={visibleTasks}
              stages={stages}
              onTaskUpdated={() => setReloadTick((t) => t + 1)}
            />
            <div className="flex flex-col items-center gap-2 py-6">
              <p className="text-xs text-muted-foreground">
                Showing {visibleTasks.length} of {total}
              </p>
              {nextCursor && (
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-border dark:border-white/10 text-foreground dark:text-white hover:bg-muted dark:hover:bg-white/5 transition-all disabled:opacity-50"
                >
                  {loadingMore ? "Loading…" : "Load more"}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TasksListPage;
