"use client";

import React, { useCallback, useEffect } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { listTasks } from "@/lib/task/api";
import type { Task } from "@/lib/task/types";
import { AddTaskModal } from "@/components/modules/dashboard/TasksComponent/AddTaskModal/AddTaskModal";
import NumberedPagination from "@/components/shared/NumberedPagination";
import { useRelatedPage } from "@/hooks/useRelatedPage";
import Plus from "@/public/assets/saleque-icons/Plus";

// Page size for the tasks list on detail pages (project standard is numbered
// pages, not load-more — see NumberedPagination/useRelatedPage).
const PAGE_SIZE = 10;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getPriorityClass(priority: string): string {
  switch (priority.toLowerCase()) {
    case "high": return "text-[#FF5E15] bg-[#FF5E15]/10";
    case "medium": return "text-blue-500 bg-blue-500/10";
    case "low": return "text-emerald-500 bg-emerald-500/10";
    default: return "text-muted-foreground bg-muted/10";
  }
}

// ─── Single task row ──────────────────────────────────────────────────────────

interface TaskRowProps {
  task: Task;
}

const TaskRow = React.memo(({ task }: TaskRowProps) => {
  return (
    <div className="flex items-center gap-4 px-5 py-3.5 group hover:bg-muted/40 dark:hover:bg-white/5 transition-colors">
      {/* Status indicator dot */}
      <div
        className={cn(
          "w-2.5 h-2.5 rounded-full shrink-0",
          task.completedAt ? "bg-emerald-500" : "bg-blue-500/50 border border-blue-500"
        )}
        title={task.completedAt ? "Completed" : "In progress"}
      />

      {/* Title */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/task/${task.id}`}
          className={cn(
            "text-sm font-semibold truncate block hover:text-blue-500 transition-colors",
            task.completedAt
              ? "line-through text-muted-foreground"
              : "text-foreground dark:text-white"
          )}
          title={task.name}
        >
          {task.name}
        </Link>
        {task.tags.length > 0 && (
          <div className="flex gap-1 mt-1 flex-wrap">
            {task.tags.map((tag, idx) => (
              <span
                key={idx}
                className="text-[9px] px-1.5 py-0.5 rounded bg-muted/50 dark:bg-white/5 text-muted-foreground border border-border/50 dark:border-white/5"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Assignee */}
      <span className="hidden sm:block text-xs font-medium text-muted-foreground shrink-0 w-24 text-right truncate">
        {task.assigneeUserId
          ? `${task.assigneeUserId.slice(0, 8)}…`
          : "Unassigned"}
      </span>

      {/* Due date */}
      <span
        className={cn(
          "hidden md:block text-xs font-medium shrink-0 w-24 text-right",
          !task.dueAt
            ? "text-muted-foreground"
            : new Date(task.dueAt) < new Date() && !task.completedAt
            ? "text-red-500 font-bold"
            : "text-muted-foreground"
        )}
      >
        {task.dueDisplay || "—"}
      </span>

      {/* Priority badge */}
      <span
        className={cn(
          "text-[10px] font-bold px-2 py-0.5 rounded shrink-0",
          getPriorityClass(task.priority)
        )}
      >
        {task.priority}
      </span>
    </div>
  );
});

TaskRow.displayName = "TaskRow";

// ─── Main content component ───────────────────────────────────────────────────

interface TasksContentProps {
  parentKind: string;
  parentId: string;
}

const TasksContentInner = ({ parentKind, parentId }: TasksContentProps) => {
  // Call sites define the fetcher inline; useRelatedPage holds it in a ref so
  // identity changes here don't retrigger the fetch effect.
  const fetchPage = useCallback(
    (offset: number, limit: number) =>
      listTasks({ parent_kind: parentKind, parent_id: parentId, offset, limit }),
    [parentKind, parentId]
  );
  const { items: tasks, page, totalPages, loading, setPage, refetch } = useRelatedPage(
    fetchPage,
    PAGE_SIZE,
    `${parentKind}:${parentId}`,
    "Failed to load tasks."
  );

  // Re-fetch when a task is created anywhere (AddTaskModal dispatches "data-refresh").
  useEffect(() => {
    const handler = () => refetch();
    window.addEventListener("data-refresh", handler);
    return () => window.removeEventListener("data-refresh", handler);
  }, [refetch]);

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-5 h-full">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-lg font-bold text-foreground dark:text-white tracking-tight">
          Tasks
        </h2>
        <AddTaskModal
          parentKind={parentKind}
          parentId={parentId}
        >
          <button
            type="button"
            className="flex items-center gap-2 text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors p-1.5 rounded-lg hover:bg-blue-500/10 active:scale-95"
          >
            <Plus width={15} height={15} color="currentColor" />
            Add Task
          </button>
        </AddTaskModal>
      </div>

      <div className="bg-white dark:bg-[#111111] border border-border/50 dark:border-white/5 rounded-2xl shadow-sm divide-y divide-border/50 dark:divide-white/5 overflow-hidden flex-1 h-full min-h-[600px]">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            <span className="text-sm">Loading tasks…</span>
          </div>
        ) : tasks.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground italic font-medium">
            No tasks yet
          </div>
        ) : (
          <div>
            {/* Column header */}
            <div className="flex items-center gap-4 px-5 py-2 border-b border-border/50 dark:border-white/5 bg-muted/20 dark:bg-white/[0.02]">
              <div className="w-2.5 shrink-0" />
              <span className="flex-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Title</span>
              <span className="hidden sm:block text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-24 text-right">Assignee</span>
              <span className="hidden md:block text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-24 text-right">Due</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-16 text-right">Priority</span>
            </div>
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </div>
        )}
      </div>

      <NumberedPagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        disabled={loading}
        className="pb-2"
      />
    </div>
  );
};

export const TasksContent = React.memo(TasksContentInner);
export default TasksContent;
