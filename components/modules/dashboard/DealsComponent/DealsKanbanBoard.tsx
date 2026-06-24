"use client";

import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from "react";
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

import type { Board, BoardStage, Deal } from "@/lib/deal/types";
import { DealConflict } from "@/lib/deal/types";
import { getBoard, updateDeal, listDeals } from "@/lib/deal/api";
import type { Pipeline } from "@/lib/pipeline/types";
import { listPipelines } from "@/lib/pipeline/api";

import { DealsKanbanColumn } from "./DealsKanbanColumn";
import { DealsCardContent } from "./DealsCardContent";

// ─── Props ────────────────────────────────────────────────────────────────────

interface DealsKanbanBoardProps {
  searchQuery?: string;
  activeFilters?: {
    stage: string;
    priority: string;
    source: string;
    tag: string;
  };
}

// ─── Per-column load-more state ───────────────────────────────────────────────

interface ColumnPaginationState {
  /** Cursor for the next page from listDeals. null = no more pages. */
  nextCursor: string | null;
  /** True while a "load more" request is in-flight for this column. */
  loading: boolean;
  /** Server-reported total for this stage (from getBoard initial load). */
  totalCount: number;
}

// ─── Internal helpers ─────────────────────────────────────────────────────────

/** Clone the board's deals map so mutations don't affect the previous state. */
function cloneColumns(
  cols: Record<string, Deal[]>
): Record<string, Deal[]> {
  const out: Record<string, Deal[]> = {};
  for (const key of Object.keys(cols)) {
    out[key] = [...cols[key]];
  }
  return out;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const DealsKanbanBoard = ({
  searchQuery = "",
  activeFilters,
}: DealsKanbanBoardProps) => {
  // ── URL sync for the selected pipeline ───────────────────────────────────────
  // Keeping it in `?pipeline=<id>` lets the (separately mounted) Add Deal modal
  // default to the same pipeline the board is showing.
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ── Board data ──────────────────────────────────────────────────────────────
  const [stages, setStages] = useState<BoardStage[]>([]);
  const [columns, setColumns] = useState<Record<string, Deal[]>>({});
  const [columnPagination, setColumnPagination] = useState<
    Record<string, ColumnPaginationState>
  >({});
  const [boardLoading, setBoardLoading] = useState(true);
  const [boardError, setBoardError] = useState<string | null>(null);

  // ── Pipeline picker ─────────────────────────────────────────────────────────
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [selectedPipelineId, setSelectedPipelineId] = useState<
    string | undefined
  >(() => searchParams.get("pipeline") ?? undefined);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Bumped to force a board reload (e.g. after a deal is created via the
  // layout's "Add Deal" modal, which dispatches a `data-refresh` event).
  const [refreshKey, setRefreshKey] = useState(0);

  // ── Drag state ──────────────────────────────────────────────────────────────
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const sourceColumnRef = useRef<string | null>(null);

  // updatedAt map for If-Match headers (keyed by deal id)
  const updatedAtRef = useRef<Map<string, string>>(new Map());

  // ── DnD sensors ─────────────────────────────────────────────────────────────
  const sensorOptions = useMemo(
    () => ({ activationConstraint: { distance: 10 } }),
    []
  );
  const sensors = useSensors(
    useSensor(PointerSensor, sensorOptions),
    useSensor(KeyboardSensor, {
      // sortableKeyboardCoordinates moves the active item to the next
      // droppable container when the user presses arrow keys.
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // ── Load pipelines once ─────────────────────────────────────────────────────
  useEffect(() => {
    listPipelines("deal")
      .then((data) => {
        setPipelines(data);
        // Keep the URL-provided pipeline if it's valid; otherwise fall back to
        // the workspace default. (Runs once on mount.)
        setSelectedPipelineId((prev) => {
          if (prev && data.some((p) => p.id === prev)) return prev;
          const defaultPipeline = data.find((p) => p.isDefault) ?? data[0];
          return defaultPipeline?.id;
        });
      })
      .catch(() => {
        // Non-fatal: board still loads with workspace default if no pipeline id
      });
    // Run once on mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load board whenever the selected pipeline changes ───────────────────────
  useEffect(() => {
    let cancelled = false;

    const loadBoard = async () => {
      setBoardLoading(true);
      setBoardError(null);
      try {
        const board: Board = await getBoard(selectedPipelineId);

        if (cancelled) return;

        // Build column map and initial pagination state
        const colMap: Record<string, Deal[]> = {};
        const paginationMap: Record<string, ColumnPaginationState> = {};

        for (const stage of board.stages) {
          colMap[stage.id] = stage.deals;
          // Seed nextCursor from the board response's per-stage nextCursor
          // (MEDIUM-3). When the backend returns a real cursor we use it
          // directly so "Load more" starts at deal 51, not a re-fetch of 1-50.
          // If the backend hasn't shipped the field yet, stage.nextCursor is
          // null (see toBoardUI) and we fall back to the old heuristic: if the
          // stage returned exactly 50 deals there may be more, so mark the
          // cursor as "__pending__" to trigger a listDeals call on the first
          // "Load more" click. When the backend ships next_cursor, that heuristic
          // is no longer needed and "__pending__" will never be set.
          const seededCursor: string | null =
            stage.nextCursor !== null
              ? stage.nextCursor
              : stage.deals.length >= 50
              ? "__pending__"
              : null;
          paginationMap[stage.id] = {
            nextCursor: seededCursor,
            loading: false,
            totalCount: stage.deals.length,
          };
          // Seed the updatedAt map
          for (const deal of stage.deals) {
            updatedAtRef.current.set(deal.id, deal.updatedAt);
          }
        }

        setStages(board.stages);
        setColumns(colMap);
        setColumnPagination(paginationMap);
      } catch (err) {
        if (cancelled) return;
        setBoardError(
          err instanceof Error ? err.message : "Failed to load board"
        );
      } finally {
        if (!cancelled) setBoardLoading(false);
      }
    };

    loadBoard();
    return () => {
      cancelled = true;
    };
  }, [selectedPipelineId, refreshKey]);

  // ── Reload the board when a deal is created/edited elsewhere ─────────────────
  useEffect(() => {
    const onRefresh = () => setRefreshKey((k) => k + 1);
    window.addEventListener("data-refresh", onRefresh);
    return () => window.removeEventListener("data-refresh", onRefresh);
  }, []);

  // ── Load more deals for a specific column ───────────────────────────────────
  const handleLoadMore = useCallback(
    async (stageId: string) => {
      const pagination = columnPagination[stageId];
      if (!pagination || pagination.loading) return;

      // Mark as loading
      setColumnPagination((prev) => ({
        ...prev,
        [stageId]: { ...prev[stageId], loading: true },
      }));

      try {
        // When cursor is "__pending__" we haven't fetched page 2 yet.
        const cursor =
          pagination.nextCursor === "__pending__"
            ? undefined
            : pagination.nextCursor ?? undefined;

        const result = await listDeals({
          stage_id: stageId,
          pipeline_id: selectedPipelineId,
          cursor,
          limit: 50,
        });

        setColumns((prev) => {
          const existing = prev[stageId] ?? [];
          // Deduplicate in case the board already has some of these
          const existingIds = new Set(existing.map((d) => d.id));
          const newDeals = result.items.filter((d) => !existingIds.has(d.id));
          return { ...prev, [stageId]: [...existing, ...newDeals] };
        });

        // Update updatedAt for newly loaded deals
        for (const deal of result.items) {
          updatedAtRef.current.set(deal.id, deal.updatedAt);
        }

        setColumnPagination((prev) => ({
          ...prev,
          [stageId]: {
            nextCursor: result.nextCursor,
            loading: false,
            totalCount: result.total,
          },
        }));
      } catch (err) {
        setColumnPagination((prev) => ({
          ...prev,
          [stageId]: { ...prev[stageId], loading: false },
        }));
        toast.error(
          err instanceof Error ? err.message : "Failed to load more deals"
        );
      }
    },
    [columnPagination, selectedPipelineId]
  );

  // ── Drag handlers ────────────────────────────────────────────────────────────

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const deal = event.active.data.current?.deal as Deal | undefined;
    if (deal) {
      activeIdRef.current = event.active.id as string;
      sourceColumnRef.current = deal.stageId;
      setActiveDeal(deal);
    }
    document.body.style.cursor = "grabbing";
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;

      setActiveDeal(null);
      document.body.style.cursor = "";

      const currentActiveId = active.id as string;
      const sourceId = sourceColumnRef.current;
      activeIdRef.current = null;
      sourceColumnRef.current = null;

      if (!over || !sourceId) return;

      const overId = over.id as string;
      let destId = overId;

      // If dropped on another card, resolve its column
      if (over.data.current?.type === "Deal") {
        const overDeal = over.data.current.deal as Deal;
        destId = overDeal.stageId;
      }

      // No cross-column move needed (or unknown destination)
      if (sourceId === destId) return;

      // Validate destination column exists in board
      if (!columns[destId]) {
        toast.error(
          "That column no longer exists. Please refresh the board."
        );
        return;
      }

      // ── Optimistic move ──────────────────────────────────────────────────────
      const dealToMove = columns[sourceId]?.find((d) => d.id === currentActiveId);
      if (!dealToMove) return;

      // Capture snapshot for rollback
      const snapshotSource = [...(columns[sourceId] ?? [])];
      const snapshotDest = [...(columns[destId] ?? [])];

      const updatedDeal: Deal = { ...dealToMove, stageId: destId };

      setColumns((prev) => {
        const cloned = cloneColumns(prev);
        cloned[sourceId] = cloned[sourceId].filter((d) => d.id !== currentActiveId);
        cloned[destId] = [updatedDeal, ...cloned[destId]];
        return cloned;
      });

      // ── Persist to API ───────────────────────────────────────────────────────
      const ifMatch = updatedAtRef.current.get(currentActiveId);

      updateDeal(
        currentActiveId,
        { stage_id: destId },
        ifMatch
      )
        .then((serverDeal) => {
          // Update the updatedAt for future conflict checks
          updatedAtRef.current.set(currentActiveId, serverDeal.updatedAt);
          // Merge the server response into the destination column
          setColumns((prev) => {
            const cloned = cloneColumns(prev);
            cloned[destId] = cloned[destId].map((d) =>
              d.id === currentActiveId ? serverDeal : d
            );
            return cloned;
          });
        })
        .catch((err: unknown) => {
          // ── Rollback ─────────────────────────────────────────────────────────
          setColumns((prev) => ({
            ...prev,
            [sourceId]: snapshotSource,
            [destId]: snapshotDest,
          }));

          if (err instanceof DealConflict) {
            toast.error(
              "Move conflict — another user updated this deal at the same time. The card has been restored to its original column. Refresh the board to see the current state.",
              { duration: 8000 }
            );
          } else {
            toast.error(
              err instanceof Error
                ? err.message
                : "Failed to move deal. The card has been restored.",
              { duration: 6000 }
            );
          }
        });
    },
    [columns]
  );

  // ── Pipeline picker dropdown handler ─────────────────────────────────────────

  const handlePipelineSelect = useCallback(
    (pipelineId: string) => {
      setSelectedPipelineId(pipelineId);
      setPickerOpen(false);
      // Reflect the selection in the URL so the Add Deal modal can pick it up.
      const params = new URLSearchParams(searchParams.toString());
      params.set("pipeline", pipelineId);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  // ── Memoised column list (prevents unnecessary re-renders from overlay) ──────

  const columnList = useMemo(
    () => (
      <div className="flex gap-6 h-full min-w-max px-2 pt-2">
        {stages.map((stage) => (
          <DealsKanbanColumn
            key={stage.id}
            stage={stage}
            deals={columns[stage.id] ?? []}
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
    () => ({
      sideEffects: defaultDropAnimationSideEffects({
        styles: { active: { opacity: "0.4" } },
      }),
    }),
    []
  );

  // ── Selected pipeline display name ───────────────────────────────────────────
  const selectedPipelineName = useMemo(
    () =>
      pipelines.find((p) => p.id === selectedPipelineId)?.name ?? "Pipeline",
    [pipelines, selectedPipelineId]
  );

  // ── Render ───────────────────────────────────────────────────────────────────

  if (boardError) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3">
        <p className="text-sm text-destructive font-medium">{boardError}</p>
        <button
          onClick={() => setSelectedPipelineId((id) => id)}
          className="text-xs text-muted-foreground hover:text-foreground underline transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-3">
      {/* ── Pipeline picker ────────────────────────────────────────────────────── */}
      {pipelines.length > 1 && (
        <div className="relative shrink-0 flex items-center gap-2">
          <span className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">
            Pipeline:
          </span>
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
                    p.id === selectedPipelineId
                      ? "font-semibold bg-muted/50 dark:bg-white/5"
                      : ""
                  }`}
                >
                  <span>{p.name}</span>
                  {p.id === selectedPipelineId && (
                    <svg
                      className="w-3.5 h-3.5 text-primary"
                      viewBox="0 0 12 12"
                      fill="currentColor"
                      aria-hidden
                    >
                      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    </svg>
                  )}
                  {p.isDefault && p.id !== selectedPipelineId && (
                    <span className="text-[10px] text-muted-foreground">default</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ── Board area ─────────────────────────────────────────────────────────── */}
      {boardLoading ? (
        <div className="flex flex-1 gap-6 px-2 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-[300px] shrink-0 h-64 rounded-2xl bg-muted/10 dark:bg-white/5 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <DndContext
          id="deals-kanban-dnd"
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="relative flex-1 min-h-0 overflow-x-auto overflow-y-hidden pb-5 custom-scrollbar">
            {stages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-sm text-muted-foreground">
                  No stages found for this pipeline.
                </p>
              </div>
            ) : (
              columnList
            )}
          </div>

          <DragOverlay dropAnimation={dropAnimation}>
            {activeDeal ? (
              <div className="w-[300px] cursor-grabbing shadow-2xl scale-105 pointer-events-none ring-2 ring-blue-500/20 rounded-xl">
                <DealsCardContent deal={activeDeal} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
};

DealsKanbanBoard.displayName = "DealsKanbanBoard";
