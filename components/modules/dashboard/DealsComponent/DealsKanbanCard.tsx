"use client";

import React, { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";
import type { DraggableAttributes } from "@dnd-kit/core";

import Link from "next/link";
import type { Deal } from "@/lib/deal/types";
import { DealsCardContent } from "./DealsCardContent";


interface DealsKanbanCardProps {
  deal: Deal;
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
  attributes: DraggableAttributes;
  listeners: SyntheticListenerMap | undefined;
}) => {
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
          // Keyboard users: Enter/Space activates drag, arrows move, Esc cancels
          aria-label={`${deal.name} — drag to move to another stage`}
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

  const style: React.CSSProperties = {
    opacity: isDragging ? 0.35 : 1,
    transition: "opacity 200ms ease",
    // Intentionally omit transform so the card stays stationary during drag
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
}, (prev, next) => prev.deal === next.deal);

DealsKanbanCard.displayName = "DealsKanbanCard";
