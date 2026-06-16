"use client";

import React, { memo, useMemo, useState, useCallback } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { BoardStage, Task } from "@/lib/task/types";
import { TasksKanbanCard } from "./TasksKanbanCard";
import Plus from "@/public/assets/saleque-icons/Plus";
import { AddTaskModal } from "./AddTaskModal/AddTaskModal";

const RENDER_CAP = 100;

export interface TasksColumnFilters {
  priority?: string;
  /** Assignee user_id UUID — sent as assignee_user_id query param. */
  assigneeUserId?: string;
  /** ISO datetime — due_at_from query param. */
  dueDateFrom?: string;
  /** ISO datetime — due_at_to query param. */
  dueDateTo?: string;
  /** Parent kind: "lead" | "account" | "deal". */
  parentKind?: string;
  /** Parent record id UUID — sent alongside parentKind. */
  parentId?: string;
  /** Stage id — sent as stage_id query param. */
  stageId?: string;
}

interface TasksKanbanColumnProps {
  stage: BoardStage;
  tasks: Task[];
  totalCount?: number;
  onLoadMore?: (stageId: string) => void;
  isLoadingMore?: boolean;
  searchQuery: string;
  activeFilters?: TasksColumnFilters;
}

interface ColumnContentProps {
  stage: BoardStage;
  tasks: Task[];
  totalCount: number;
  onLoadMore?: (stageId: string) => void;
  isLoadingMore: boolean;
  setNodeRef: (element: HTMLElement | null) => void;
}

const TasksKanbanColumnContent = memo(
  ({ stage, tasks, totalCount, onLoadMore, isLoadingMore, setNodeRef }: ColumnContentProps) => {
    const [expanded, setExpanded] = useState(false);
    const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);

    const visibleTasks = useMemo(
      () => (tasks.length > RENDER_CAP && !expanded ? tasks.slice(0, RENDER_CAP) : tasks),
      [tasks, expanded]
    );

    const hasMoreOnServer = totalCount > tasks.length;
    const hasMoreInState = tasks.length > RENDER_CAP && !expanded;

    const handleLoadMore = useCallback(() => {
      if (hasMoreInState) setExpanded(true);
      else if (hasMoreOnServer && onLoadMore) onLoadMore(stage.id);
    }, [hasMoreInState, hasMoreOnServer, onLoadMore, stage.id]);

    const stageColor = stage.color ?? "#6366F1";

    return (
      <div className="flex flex-col w-[300px] shrink-0 h-full group/column">
        <div
          className="flex-1 flex flex-col rounded-2xl bg-muted/5 dark:bg-[#111111] border group-hover/column:border-border/50 dark:group-hover/column:border-white/5 transition-colors overflow-hidden border-t-2 shadow-sm"
          style={{ borderTopColor: stageColor }}
        >
          {/* Header */}
          <div className="sticky top-0 z-20 bg-white dark:bg-[#111111] p-2 pb-4">
            <div className="flex items-center justify-between h-9 px-1 mt-1">
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border-2 shadow-sm transition-all bg-opacity-10"
                  style={{ backgroundColor: `${stageColor}15`, borderColor: `${stageColor}44` }}
                >
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: stageColor }} />
                  <span className="text-[12px] font-bold truncate max-w-[140px]" style={{ color: stageColor }}>
                    {stage.name}
                  </span>
                  <span className="text-[10px] font-bold text-white bg-neutral-900/80 dark:bg-black/60 px-1.5 py-0.5 rounded-md min-w-[20px] text-center">
                    {tasks.length.toString().padStart(2, "0")}
                  </span>
                </div>
              </div>

              <AddTaskModal>
                <button
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/10 rounded-lg transition-all"
                  aria-label={`Add task to ${stage.name}`}
                >
                  <Plus width={18} height={18} color="currentColor" />
                </button>
              </AddTaskModal>
            </div>
          </div>

          {/* Card list */}
          <div ref={setNodeRef} className="flex-1 flex flex-col gap-4 p-2 overflow-y-auto pb-10 custom-scrollbar">
            <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
              {visibleTasks.map((task) => (
                <TasksKanbanCard key={task.id} task={task} />
              ))}
            </SortableContext>

            {tasks.length === 0 && (
              <div className="flex-1 min-h-[150px] flex items-center justify-center border-2 border-dashed border-border/10 rounded-xl bg-muted/5">
                <p className="text-[11px] text-muted-foreground/40 font-semibold uppercase tracking-widest italic">
                  Drop here
                </p>
              </div>
            )}

            {(hasMoreOnServer || hasMoreInState) && (
              <button
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="w-full py-2 text-[12px] font-semibold text-muted-foreground hover:text-foreground border border-dashed border-border/30 hover:border-border/60 rounded-xl transition-all disabled:opacity-50"
                aria-label={`Load more tasks for ${stage.name}`}
              >
                {isLoadingMore
                  ? "Loading…"
                  : hasMoreInState
                  ? `Show all ${tasks.length}`
                  : `Load more (${totalCount - tasks.length} remaining)`}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.tasks === next.tasks &&
    prev.stage.id === next.stage.id &&
    prev.totalCount === next.totalCount &&
    prev.isLoadingMore === next.isLoadingMore
);

TasksKanbanColumnContent.displayName = "TasksKanbanColumnContent";

export const TasksKanbanColumn = memo(
  ({ tasks, searchQuery, activeFilters, totalCount = 0, onLoadMore, isLoadingMore = false, ...props }: TasksKanbanColumnProps) => {
    const { setNodeRef } = useDroppable({
      id: props.stage.id,
      data: { type: "Column", stage: props.stage },
    });

    const filteredTasks = useMemo(() => {
      const q = searchQuery.toLowerCase();
      const hasFilters =
        !!q ||
        !!activeFilters?.priority ||
        !!activeFilters?.assigneeUserId ||
        !!activeFilters?.parentKind;
      if (!hasFilters) return tasks;
      return tasks.filter((task) => {
        const matchSearch =
          !q ||
          task.name.toLowerCase().includes(q) ||
          (task.description?.toLowerCase().includes(q) ?? false);
        const matchPriority =
          !activeFilters?.priority ||
          task.priority.toLowerCase() === activeFilters.priority.toLowerCase();
        const matchAssignee =
          !activeFilters?.assigneeUserId ||
          task.assigneeUserId === activeFilters.assigneeUserId;
        const matchParentKind =
          !activeFilters?.parentKind ||
          task.parentKind === activeFilters.parentKind;
        const matchParentId =
          !activeFilters?.parentId ||
          task.parentId === activeFilters.parentId;
        return matchSearch && matchPriority && matchAssignee && matchParentKind && matchParentId;
      });
    }, [tasks, searchQuery, activeFilters]);

    return (
      <TasksKanbanColumnContent
        {...props}
        tasks={filteredTasks}
        totalCount={totalCount}
        onLoadMore={onLoadMore}
        isLoadingMore={isLoadingMore}
        setNodeRef={setNodeRef}
      />
    );
  },
  (prev, next) =>
    prev.tasks === next.tasks &&
    prev.searchQuery === next.searchQuery &&
    prev.activeFilters === next.activeFilters &&
    prev.stage.id === next.stage.id &&
    prev.totalCount === next.totalCount &&
    prev.isLoadingMore === next.isLoadingMore
);

TasksKanbanColumn.displayName = "TasksKanbanColumn";
