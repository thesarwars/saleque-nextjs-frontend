"use client";

import React, { memo, useMemo } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Deal, Stage } from "./DealsDemoData";
import { DealsKanbanCard } from "./DealsKanbanCard";
import Plus from "@/public/assets/saleque-icons/Plus";
import { AddDealModal } from "./AddDealModal/AddDealModal";

interface DealsKanbanColumnProps {
  stage: Stage;
  deals: Deal[];
  searchQuery: string;
  activeFilters?: {
    stage: string;
    priority: string;
    source: string;
    tag: string;
  };
}


const DealsKanbanColumnContent = memo(({ stage, deals, setNodeRef }: { stage: Stage; deals: Deal[]; setNodeRef: (element: HTMLElement | null) => void }) => {
  
  // console.info(`[Re-render] Column CONTENT: ${stage.name}`);

  const totalAmount = useMemo(
    () => deals.reduce((sum, deal) => sum + deal.amount, 0),
    [deals]
  );

  const dealIds = useMemo(() => deals.map((d) => d.id), [deals]);

  const formatShortCurrency = (amount: number) => {
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}k`;
    return `$${amount}`;
  };

  return (
    <div className="flex flex-col w-[300px] shrink-0 h-full group/column">
      <div
        className="flex-1 flex flex-col rounded-2xl bg-muted/5 dark:bg-[#111111] border group-hover/column:border-border/50 dark:group-hover/column:border-white/5 transition-colors overflow-hidden border-t-2 shadow-sm"
        style={{ borderTopColor: stage.color }}
      >
        <div className="sticky top-0 z-20 bg-white dark:bg-[#111111] p-2 pb-4">
          <div className="flex items-center justify-between h-9 px-1 mt-1">
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border-2 shadow-sm transition-all bg-opacity-10"
                style={{
                  backgroundColor: `${stage.color}15`,
                  borderColor: `${stage.color}44`,
                }}
              >
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: stage.color }} />
                <span
                  className="text-[12px] font-bold truncate max-w-[100px]"
                  style={{ color: stage.color }}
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
              <button className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/10 rounded-lg transition-all">
                <Plus width={18} height={18} color="currentColor" />
              </button>
            </AddDealModal>
          </div>
        </div>

        <div
          ref={setNodeRef}
          className="flex-1 flex flex-col gap-4 p-2 overflow-y-auto pb-10 custom-scrollbar"
        >
          <SortableContext items={dealIds} strategy={verticalListSortingStrategy}>
            {deals.map((deal) => (
              <DealsKanbanCard key={deal.id} deal={deal} />
            ))}
          </SortableContext>

          {deals.length === 0 && (
            <div className="flex-1 min-h-[150px] flex items-center justify-center border-2 border-dashed border-border/10 rounded-xl bg-muted/5">
              <p className="text-[11px] text-muted-foreground/40 font-semibold uppercase tracking-widest italic">
                Drop here
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}, (prev, next) => {
  // Only re-render if the deals reference or stage ID changes
  return prev.deals === next.deals && prev.stage.id === next.stage.id;
});

DealsKanbanColumnContent.displayName = "DealsKanbanColumnContent";


export const DealsKanbanColumn = memo(({ deals, searchQuery, activeFilters, ...props }: DealsKanbanColumnProps) => {
  const { setNodeRef } = useDroppable({
    id: props.stage.id,
    data: { type: "Column", stage: props.stage },
  });

  // console.log(`[Re-render] Column WRAPPER: ${props.stage.name}`);

  // Internal Filtering: Ensures this column only updates its child content if its own filtered result changes.
  const filteredDeals = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const result = deals.filter((deal) => {
      const matchSearch =
        !q ||
        deal.name.toLowerCase().includes(q) ||
        deal.company.toLowerCase().includes(q) ||
        deal.contactEmail.toLowerCase().includes(q);
      
      const matchStage = !activeFilters?.stage || deal.stage.name === activeFilters.stage;
      const matchPriority = !activeFilters?.priority || deal.priority === activeFilters.priority;
      
      return matchSearch && matchStage && matchPriority;
    });

    // We return the original 'deals' if total count matches and filters are empty to maintain reference
    if (!q && !activeFilters?.stage && !activeFilters?.priority) return deals;
    
    return result;
  }, [deals, searchQuery, activeFilters]);

  return <DealsKanbanColumnContent {...props} deals={filteredDeals} setNodeRef={setNodeRef} />;
}, (prev, next) => {
  // Memoize the wrapper: Only re-render if the core props change.
  return (
    prev.deals === next.deals &&
    prev.searchQuery === next.searchQuery &&
    prev.activeFilters === next.activeFilters &&
    prev.stage.id === next.stage.id
  );
});

DealsKanbanColumn.displayName = "DealsKanbanColumn";
