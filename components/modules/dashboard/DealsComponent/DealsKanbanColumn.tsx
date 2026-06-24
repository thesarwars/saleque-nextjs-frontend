"use client";

import React, { memo, useMemo, useState, useCallback } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { BoardStage, Deal } from "@/lib/deal/types";
import { DealsKanbanCard } from "./DealsKanbanCard";
import Plus from "@/public/assets/saleque-icons/Plus";
import { AddDealModal } from "./AddDealModal/AddDealModal";

// ─── Column-level pagination cap ─────────────────────────────────────────────
// The board API returns all deals for the initial load (first 50). "Load more"
// uses listDeals() fetched from the parent and appended via onLoadMore.
// Virtualization note: when a column has > 100 deals we only render the first
// 100 to keep the DOM size reasonable. A full virtual-scroll solution (e.g.
// @tanstack/react-virtual) would be a separate task.
const RENDER_CAP = 100;

interface DealsKanbanColumnProps {
  stage: BoardStage;
  deals: Deal[];
  /** Total deal count for this stage (from server). Used to show "Load more". */
  totalCount?: number;
  /** When called, the parent should fetch the next page for this stage and
   *  append deals. */
  onLoadMore?: (stageId: string) => void;
  isLoadingMore?: boolean;
  searchQuery: string;
  activeFilters?: {
    stage: string;
    priority: string;
    source: string;
    tag: string;
  };
}

// ─── Inner content (avoids re-render during drag overlay changes) ─────────────

interface ColumnContentProps {
  stage: BoardStage;
  deals: Deal[];
  totalCount: number;
  onLoadMore?: (stageId: string) => void;
  isLoadingMore: boolean;
  setNodeRef: (element: HTMLElement | null) => void;
}

const DealsKanbanColumnContent = memo(
  ({
    stage,
    deals,
    totalCount,
    onLoadMore,
    isLoadingMore,
    setNodeRef,
  }: ColumnContentProps) => {
    const [expanded, setExpanded] = useState(false);

    const totalAmount = useMemo(
      () => deals.reduce((sum, deal) => sum + deal.amount, 0),
      [deals]
    );

    const dealIds = useMemo(() => deals.map((d) => d.id), [deals]);

    // If we have more than RENDER_CAP deals in state we cap rendering to avoid
    // crashing the browser. A virtualized list would be ideal for >100 cards.
    const visibleDeals = useMemo(
      () => (deals.length > RENDER_CAP && !expanded ? deals.slice(0, RENDER_CAP) : deals),
      [deals, expanded]
    );

    const hasMoreOnServer = totalCount > deals.length;
    const hasMoreInState = deals.length > RENDER_CAP && !expanded;

    const handleLoadMore = useCallback(() => {
      if (hasMoreInState) {
        setExpanded(true);
      } else if (hasMoreOnServer && onLoadMore) {
        onLoadMore(stage.id);
      }
    }, [hasMoreInState, hasMoreOnServer, onLoadMore, stage.id]);

    const stageColor = stage.color ?? "#6366F1";

    const formatShortCurrency = (amount: number) => {
      if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
      if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}k`;
      return `$${amount}`;
    };

    return (
      <div className="flex flex-col w-[300px] shrink-0 h-full group/column">
        <div
          className="flex-1 flex flex-col rounded-2xl bg-muted/5 dark:bg-[#111111] border group-hover/column:border-border/50 dark:group-hover/column:border-white/5 transition-colors overflow-hidden border-t-2 shadow-sm"
          style={{ borderTopColor: stageColor }}
        >
          {/* Column header */}
          <div className="sticky top-0 z-20 bg-white dark:bg-[#111111] p-2 pb-4">
            <div className="flex items-center justify-between h-9 px-1 mt-1">
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border-2 shadow-sm transition-all bg-opacity-10"
                  style={{
                    backgroundColor: `${stageColor}15`,
                    borderColor: `${stageColor}44`,
                  }}
                >
                  <div
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ backgroundColor: stageColor }}
                  />
                  <span
                    className="text-[12px] font-bold truncate max-w-[100px]"
                    style={{ color: stageColor }}
                  >
                    {stage.name}
                  </span>
                  <span className="text-[10px] font-bold text-white bg-neutral-900/80 dark:bg-black/60 px-1.5 py-0.5 rounded-md min-w-[20px] text-center">
                    {deals.length.toString().padStart(2, "0")}
                  </span>
                </div>

                <div className="px-3 py-1.5 rounded-lg bg-muted/50 dark:bg-white/5 border border-border/50 dark:border-white/10 shadow-sm">
                  <span className="text-[12px] font-bold text-foreground/80 dark:text-foreground/90">
                    {formatShortCurrency(totalAmount)}
                  </span>
                </div>
              </div>

              <AddDealModal defaultStage={stage.name}>
                <button
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/10 rounded-lg transition-all"
                  aria-label={`Add deal to ${stage.name}`}
                >
                  <Plus width={18} height={18} color="currentColor" />
                </button>
              </AddDealModal>
            </div>
          </div>

          {/* Card list */}
          <div
            ref={setNodeRef}
            className="flex-1 flex flex-col gap-4 p-2 overflow-y-auto pb-10 custom-scrollbar"
          >
            <SortableContext items={dealIds} strategy={verticalListSortingStrategy}>
              {visibleDeals.map((deal) => (
                <DealsKanbanCard key={deal.id} deal={deal} />
              ))}
            </SortableContext>

            {/* Empty state */}
            {deals.length === 0 && (
              <div className="flex-1 min-h-[150px] flex items-center justify-center border-2 border-dashed border-border/10 rounded-xl bg-muted/5">
                <p className="text-[11px] text-muted-foreground/40 font-semibold uppercase tracking-widest italic">
                  Drop here
                </p>
              </div>
            )}

            {/* Load more / expand */}
            {(hasMoreOnServer || hasMoreInState) && (
              <button
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="w-full py-2 text-[12px] font-semibold text-muted-foreground hover:text-foreground border border-dashed border-border/30 hover:border-border/60 rounded-xl transition-all disabled:opacity-50"
                aria-label={`Load more deals for ${stage.name}`}
              >
                {isLoadingMore
                  ? "Loading…"
                  : hasMoreInState
                  ? `Show all ${deals.length}`
                  : `Load more (${totalCount - deals.length} remaining)`}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.deals === next.deals &&
    prev.stage.id === next.stage.id &&
    prev.totalCount === next.totalCount &&
    prev.isLoadingMore === next.isLoadingMore
);

DealsKanbanColumnContent.displayName = "DealsKanbanColumnContent";

// ─── Exported column wrapper (handles filtering + droppable registration) ─────

export const DealsKanbanColumn = memo(
  ({
    deals,
    searchQuery,
    activeFilters,
    totalCount = 0,
    onLoadMore,
    isLoadingMore = false,
    ...props
  }: DealsKanbanColumnProps) => {
    const { setNodeRef } = useDroppable({
      id: props.stage.id,
      data: { type: "Column", stage: props.stage },
    });

    const filteredDeals = useMemo(() => {
      const q = searchQuery.toLowerCase();
      const hasFilters =
        !!q ||
        !!activeFilters?.stage ||
        !!activeFilters?.priority ||
        !!activeFilters?.source ||
        !!activeFilters?.tag;

      if (!hasFilters) return deals;

      return deals.filter((deal) => {
        const matchSearch =
          !q ||
          deal.name.toLowerCase().includes(q) ||
          (deal.contactName?.toLowerCase().includes(q) ?? false) ||
          (deal.contactEmail?.toLowerCase().includes(q) ?? false);

        // stage filter: stageId matches UUID from filter
        const matchStage =
          !activeFilters?.stage || deal.stageId === activeFilters.stage;

        const matchPriority =
          !activeFilters?.priority ||
          deal.priority.toLowerCase() === activeFilters.priority.toLowerCase();

        const matchSource =
          !activeFilters?.source || deal.source === activeFilters.source;

        // tag filter: filter value is a tag_id (UUID) → match against the deal's tag ids
        const matchTag =
          !activeFilters?.tag || deal.tagIds.includes(activeFilters.tag);

        return matchSearch && matchStage && matchPriority && matchSource && matchTag;
      });
    }, [deals, searchQuery, activeFilters]);

    return (
      <DealsKanbanColumnContent
        {...props}
        deals={filteredDeals}
        totalCount={totalCount}
        onLoadMore={onLoadMore}
        isLoadingMore={isLoadingMore}
        setNodeRef={setNodeRef}
      />
    );
  },
  (prev, next) =>
    prev.deals === next.deals &&
    prev.searchQuery === next.searchQuery &&
    prev.activeFilters === next.activeFilters &&
    prev.stage.id === next.stage.id &&
    prev.totalCount === next.totalCount &&
    prev.isLoadingMore === next.isLoadingMore
);

DealsKanbanColumn.displayName = "DealsKanbanColumn";
