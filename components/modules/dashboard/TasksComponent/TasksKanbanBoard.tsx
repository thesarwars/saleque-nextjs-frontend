"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  defaultDropAnimationSideEffects,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import type { Board, BoardStage, Task } from "@/lib/task/types";
import { TaskConflict } from "@/lib/task/types";
import { getBoard, updateTask, listTasks } from "@/lib/task/api";
import type { Pipeline } from "@/lib/pipeline/types";
import { listPipelines } from "@/lib/pipeline/api";

import { TasksKanbanColumn, type TasksColumnFilters } from "./TasksKanbanColumn";
import { TasksCardContent } from "./TasksCardContent";

interface TasksKanbanBoardProps {
  searchQuery?: string;
  activeFilters?: TasksColumnFilters;
}

interface ColumnPaginationState {
  nextCursor: string | null;
  loading: boolean;
  totalCount: number;
}

function cloneColumns(cols: Record<string, Task[]>): Record<string, Task[]> {
  const out: Record<string, Task[]> = {};
  for (const key of Object.keys(cols)) out[key] = [...cols[key]];
  return out;
}

export const TasksKanbanBoard = ({ searchQuery = "", activeFilters }: TasksKanbanBoardProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [stages, setStages] = useState<BoardStage[]>([]);
  const [columns, setColumns] = useState<Record<string, Task[]>>({});
  const [columnPagination, setColumnPagination] = useState<Record<string, ColumnPaginationState>>({});
  const [boardLoading, setBoardLoading] = useState(true);
  const [boardError, setBoardError] = useState<string | null>(null);

  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [selectedPipelineId, setSelectedPipelineId] = useState<string | undefined>(
    () => searchParams.get("pipeline") ?? undefined
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const sourceColumnRef = useRef<string | null>(null);
  const updatedAtRef = useRef<Map<string, string>>(new Map());

  const sensorOptions = useMemo(() => ({ activationConstraint: { distance: 10 } }), []);
  const sensors = useSensors(
    useSensor(PointerSensor, sensorOptions),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Load task pipelines once
  useEffect(() => {
    listPipelines("task")
      .then((data) => {
        setPipelines(data);
        setSelectedPipelineId((prev) => {
          if (prev && data.some((p) => p.id === prev)) return prev;
          const def = data.find((p) => p.isDefault) ?? data[0];
          return def?.id;
        });
      })
      .catch(() => {
        /* non-fatal — board loads default */
      });
  }, []);

  // Load board on pipeline change / refresh
  useEffect(() => {
    let cancelled = false;
    const loadBoard = async () => {
      setBoardLoading(true);
      setBoardError(null);
      try {
        const board: Board = await getBoard(selectedPipelineId);
        if (cancelled) return;
        const colMap: Record<string, Task[]> = {};
        const paginationMap: Record<string, ColumnPaginationState> = {};
        for (const stage of board.stages) {
          colMap[stage.id] = stage.tasks;
          const seededCursor: string | null =
            stage.nextCursor !== null ? stage.nextCursor : stage.tasks.length >= 50 ? "__pending__" : null;
          paginationMap[stage.id] = {
            nextCursor: seededCursor,
            loading: false,
            totalCount: stage.tasks.length,
          };
          for (const task of stage.tasks) updatedAtRef.current.set(task.id, task.updatedAt);
        }
        setStages(board.stages);
        setColumns(colMap);
        setColumnPagination(paginationMap);
      } catch (err) {
        if (cancelled) return;
        setBoardError(err instanceof Error ? err.message : "Failed to load board");
      } finally {
        if (!cancelled) setBoardLoading(false);
      }
    };
    loadBoard();
    return () => {
      cancelled = true;
    };
  }, [selectedPipelineId, refreshKey]);

  useEffect(() => {
    const onRefresh = () => setRefreshKey((k) => k + 1);
    window.addEventListener("data-refresh", onRefresh);
    return () => window.removeEventListener("data-refresh", onRefresh);
  }, []);

  const handleLoadMore = useCallback(
    async (stageId: string) => {
      const pagination = columnPagination[stageId];
      if (!pagination || pagination.loading) return;
      setColumnPagination((prev) => ({ ...prev, [stageId]: { ...prev[stageId], loading: true } }));
      try {
        const cursor =
          pagination.nextCursor === "__pending__" ? undefined : pagination.nextCursor ?? undefined;
        const result = await listTasks({
          stage_id: stageId,
          pipeline_id: selectedPipelineId,
          cursor,
          limit: 50,
        });
        setColumns((prev) => {
          const existing = prev[stageId] ?? [];
          const existingIds = new Set(existing.map((t) => t.id));
          const fresh = result.items.filter((t) => !existingIds.has(t.id));
          return { ...prev, [stageId]: [...existing, ...fresh] };
        });
        for (const task of result.items) updatedAtRef.current.set(task.id, task.updatedAt);
        setColumnPagination((prev) => ({
          ...prev,
          [stageId]: { nextCursor: result.nextCursor, loading: false, totalCount: result.total },
        }));
      } catch (err) {
        setColumnPagination((prev) => ({ ...prev, [stageId]: { ...prev[stageId], loading: false } }));
        toast.error(err instanceof Error ? err.message : "Failed to load more tasks");
      }
    },
    [columnPagination, selectedPipelineId]
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const task = event.active.data.current?.task as Task | undefined;
    if (task) {
      activeIdRef.current = event.active.id as string;
      sourceColumnRef.current = task.stageId;
      setActiveTask(task);
    }
    document.body.style.cursor = "grabbing";
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveTask(null);
      document.body.style.cursor = "";

      const currentActiveId = active.id as string;
      const sourceId = sourceColumnRef.current;
      activeIdRef.current = null;
      sourceColumnRef.current = null;

      if (!over || !sourceId) return;
      const overId = over.id as string;
      let destId = overId;
      if (over.data.current?.type === "Task") {
        destId = (over.data.current.task as Task).stageId;
      }
      if (sourceId === destId) return;
      if (!columns[destId]) {
        toast.error("That column no longer exists. Please refresh the board.");
        return;
      }

      const taskToMove = columns[sourceId]?.find((t) => t.id === currentActiveId);
      if (!taskToMove) return;

      const snapshotSource = [...(columns[sourceId] ?? [])];
      const snapshotDest = [...(columns[destId] ?? [])];
      const movedTask: Task = { ...taskToMove, stageId: destId };

      setColumns((prev) => {
        const cloned = cloneColumns(prev);
        cloned[sourceId] = cloned[sourceId].filter((t) => t.id !== currentActiveId);
        cloned[destId] = [movedTask, ...cloned[destId]];
        return cloned;
      });

      const ifMatch = updatedAtRef.current.get(currentActiveId);
      updateTask(currentActiveId, { stage_id: destId }, ifMatch)
        .then((serverTask) => {
          updatedAtRef.current.set(currentActiveId, serverTask.updatedAt);
          setColumns((prev) => {
            const cloned = cloneColumns(prev);
            cloned[destId] = cloned[destId].map((t) => (t.id === currentActiveId ? serverTask : t));
            return cloned;
          });
        })
        .catch((err: unknown) => {
          setColumns((prev) => ({ ...prev, [sourceId]: snapshotSource, [destId]: snapshotDest }));
          if (err instanceof TaskConflict) {
            toast.error(
              "Move conflict — another user updated this task at the same time. The card was restored. Refresh to see the current state.",
              { duration: 8000 }
            );
          } else {
            toast.error(
              err instanceof Error ? err.message : "Failed to move task. The card was restored.",
              { duration: 6000 }
            );
          }
        });
    },
    [columns]
  );

  const handlePipelineSelect = useCallback(
    (pipelineId: string) => {
      setSelectedPipelineId(pipelineId);
      setPickerOpen(false);
      const params = new URLSearchParams(searchParams.toString());
      params.set("pipeline", pipelineId);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const columnList = useMemo(
    () => (
      <div className="flex gap-6 h-full min-w-max px-2 pt-2">
        {stages.map((stage) => (
          <TasksKanbanColumn
            key={stage.id}
            stage={stage}
            tasks={columns[stage.id] ?? []}
            totalCount={columnPagination[stage.id]?.totalCount ?? 0}
            onLoadMore={handleLoadMore}
            isLoadingMore={columnPagination[stage.id]?.loading ?? false}
            searchQuery={searchQuery}
            activeFilters={activeFilters}
          />
        ))}
      </div>
    ),
    [stages, columns, columnPagination, searchQuery, activeFilters, handleLoadMore]
  );

  const dropAnimation = useMemo(
    () => ({ sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: "0.4" } } }) }),
    []
  );

  const selectedPipelineName = useMemo(
    () => pipelines.find((p) => p.id === selectedPipelineId)?.name ?? "Pipeline",
    [pipelines, selectedPipelineId]
  );

  if (boardError) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3">
        <p className="text-sm text-destructive font-medium">{boardError}</p>
        <button
          onClick={() => setRefreshKey((k) => k + 1)}
          className="text-xs text-muted-foreground hover:text-foreground underline transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-3">
      {pipelines.length > 1 && (
        <div className="relative shrink-0 flex items-center gap-2">
          <span className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">Pipeline:</span>
          <button
            onClick={() => setPickerOpen((o) => !o)}
            aria-haspopup="listbox"
            aria-expanded={pickerOpen}
            aria-label="Select pipeline"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border/50 dark:border-white/10 text-[13px] font-semibold text-foreground bg-white dark:bg-[#1d1d1d] hover:border-foreground/30 transition-all shadow-sm"
          >
            {selectedPipelineName}
            <svg
              className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${pickerOpen ? "rotate-180" : ""}`}
              viewBox="0 0 12 12"
              fill="currentColor"
              aria-hidden
            >
              <path d="M6 9L2 4h8z" />
            </svg>
          </button>
          {pickerOpen && (
            <ul
              role="listbox"
              aria-label="Pipelines"
              className="absolute top-full left-16 mt-1 z-50 min-w-[180px] bg-white dark:bg-[#1d1d1d] border border-border/50 dark:border-white/10 rounded-xl shadow-xl overflow-hidden"
            >
              {pipelines.map((p) => (
                <li
                  key={p.id}
                  role="option"
                  aria-selected={p.id === selectedPipelineId}
                  onClick={() => handlePipelineSelect(p.id)}
                  className={`flex items-center justify-between px-3 py-2 text-sm cursor-pointer hover:bg-muted dark:hover:bg-white/5 transition-colors ${
                    p.id === selectedPipelineId ? "font-semibold bg-muted/50 dark:bg-white/5" : ""
                  }`}
                >
                  <span>{p.name}</span>
                  {p.isDefault && p.id !== selectedPipelineId && (
                    <span className="text-[10px] text-muted-foreground">default</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {boardLoading ? (
        <div className="flex flex-1 gap-6 px-2 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="w-[300px] shrink-0 h-64 rounded-2xl bg-muted/10 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : (
        <DndContext
          id="tasks-kanban-dnd"
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="relative flex-1 min-h-0 overflow-x-auto overflow-y-hidden pb-5 custom-scrollbar">
            {stages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-sm text-muted-foreground">No stages found for this pipeline.</p>
              </div>
            ) : (
              columnList
            )}
          </div>

          <DragOverlay dropAnimation={dropAnimation}>
            {activeTask ? (
              <div className="w-[300px] cursor-grabbing shadow-2xl scale-105 pointer-events-none ring-2 ring-blue-500/20 rounded-xl">
                <TasksCardContent task={activeTask} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
};

TasksKanbanBoard.displayName = "TasksKanbanBoard";
