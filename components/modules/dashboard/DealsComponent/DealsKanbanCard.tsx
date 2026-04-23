/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";

import Link from "next/link";
import { Deal } from "./DealsDemoData";
import { DealsCardContent } from "./DealsCardContent";


interface DealsKanbanCardProps {
  deal: Deal;
  isDragging?: boolean;
}

/**
 * ─── ISOLATED CARD UI ────────────────────────────────────────────────────────
 * This component is strictly memoized. It only re-renders if the deal object 
 * reference changes. It is completely blind to live drag movements/transforms.
 */
const DealsKanbanCardUI = memo(({ 
  deal, 
  attributes, 
  listeners, 
}: { 
  deal: Deal; 
  attributes: any; 
  listeners: any; 
}) => {
  // This should NOT log during dragging.
  // console.log(`[Re-render] Card UI: ${deal.name}`);

  return (
    <div className="relative w-full group select-none outline-none">
      <Link
        href={`/deal/${deal.id}`}
        className="block active:scale-[0.98] transition-transform"
      >
        <div
          {...attributes}
          {...listeners}
          className="rounded-xl cursor-grab active:cursor-grabbing"
        >
          <DealsCardContent deal={deal} />
        </div>
      </Link>
    </div>
  );
}, (prev, next) => prev.deal === next.deal);

DealsKanbanCardUI.displayName = "DealsKanbanCardUI";


export const DealsKanbanCard = memo(({ deal }: DealsKanbanCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    isDragging,
  } = useSortable({
    id: deal.id,
    data: { type: "Deal", deal },
  });

  //  console.log(`[Re-render] Card WRAPPER: ${deal.name}`);

  // STYLES: 
  // We apply isDragging (ghost effect) here at the wrapper level.
  // We omit 'transform' because the user wants a stationary list during drag.
  const style: React.CSSProperties = {
    opacity: isDragging ? 0.35 : 1,
    transition: "opacity 200ms ease",
    // CRITICAL: We do not pass transform/transition here to skip movement renders
  };

  return (
    <div ref={setNodeRef} style={style}>
      <DealsKanbanCardUI 
        deal={deal} 
        attributes={attributes} 
        listeners={listeners} 
      />
    </div>
  );
}, (prev, next) => {
  // Only re-render the wrapper if the deal object changes.
  // dnd-kit internals handle the 'isDragging' toggle without needing us to 
  // deep-compare props here, but we must ensure we don't block necessary status updates.
  return prev.deal === next.deal;
});

DealsKanbanCard.displayName = "DealsKanbanCard";
