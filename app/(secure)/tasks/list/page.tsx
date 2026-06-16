"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { listTasks } from "@/lib/task/api";
import type { Task } from "@/lib/task/types";
import { listPipelines } from "@/lib/pipeline/api";
import type { PipelineStatus } from "@/lib/pipeline/types";
import { TasksListTab } from "@/components/modules/dashboard/TasksComponent/TasksListTab";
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
import useDebounce from "@/hooks/useDebounce";

const taskTabs: TabOption<"grid" | "list">[] = [
  { id: "grid", label: "Grid", icon: <KanbanViewIcon /> },
  { id: "list", label: "List", icon: <ListIcon /> },
];

const PAGE_SIZE = 25;

const TasksListPage = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState<TaskActiveFilters>(EMPTY_TASK_FILTERS);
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

  // ── Fetch tasks (server-side filters + cursor pagination) ────────────────────
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const buildParams = useCallback(
    (cursor?: string) => ({
      stage_id: activeFilters.stageId || undefined,
      priority: activeFilters.priority || undefined,
      assignee_user_id: activeFilters.assigneeUserId || undefined,
      due_at_from: activeFilters.dueDateFrom || undefined,
      due_at_to: activeFilters.dueDateTo || undefined,
      parent_kind: activeFilters.parentKind || undefined,
      parent_id: activeFilters.parentId || undefined,
      cursor,
      limit: PAGE_SIZE,
    }),
    [activeFilters]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true); // eslint-disable-line react-hooks/set-state-in-effect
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

  // ── Client-side search (name) ─────────────────────────────────────────────────
  const visibleTasks = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    return tasks.filter((t) => !q || t.name.toLowerCase().includes(q));
  }, [tasks, debouncedSearch]);

  const handleFilterChange = (updates: Partial<TaskActiveFilters>) => {
    setActiveFilters((prev) => ({ ...prev, ...updates }));
  };

  const handleFilterRemove = (key: string) => {
    setActiveFilters((prev) => ({ ...prev, [key]: "" }));
  };

  const isAnyFilterActive = Object.values(activeFilters).some((v) => v);

  const stageNameById = useMemo(() => {
    const m = new Map<string, string>();
    stages.forEach((s) => m.set(s.id, s.name));
    return m;
  }, [stages]);

  const activeFilterTags = [
    activeFilters.stageId
      ? { key: "stageId", label: `Stage: ${stageNameById.get(activeFilters.stageId) ?? activeFilters.stageId}` }
      : null,
    activeFilters.priority
      ? { key: "priority", label: `Priority: ${activeFilters.priority}` }
      : null,
    activeFilters.assigneeUserId
      ? { key: "assigneeUserId", label: "Assignee: (filtered)" }
      : null,
    activeFilters.dueDateFrom || activeFilters.dueDateTo
      ? { key: "dueDateFrom", label: "Due Date: range" }
      : null,
    activeFilters.parentKind
      ? { key: "parentKind", label: `Parent: ${activeFilters.parentKind}` }
      : null,
  ].filter((f): f is { key: string; label: string } => f !== null);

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
            setActiveFilters(EMPTY_TASK_FILTERS);
            setReloadTick((t) => t + 1);
          }}
          filterTags={activeFilterTags.map((f) => (
            <FilterTag key={f.key} filterKey={f.key} label={f.label} onRemove={handleFilterRemove} />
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
