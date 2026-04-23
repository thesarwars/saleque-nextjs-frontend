"use client";

import React, { useState, useMemo, useCallback, useRef } from "react";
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

import { dealsData as initialDeals, stages, Deal } from "./DealsDemoData";
import { DealsKanbanColumn } from "./DealsKanbanColumn";
import { DealsCardContent } from "./DealsCardContent";

interface DealsKanbanBoardProps {
  searchQuery?: string;
  activeFilters?: {
    stage: string;
    priority: string;
    source: string;
    tag: string;
  };
}

// Helper to group initial deals
const groupDeals = (deals: Deal[]): Record<string, Deal[]> => {
  const groups: Record<string, Deal[]> = {};
  stages.forEach((stage) => {
    groups[stage.id] = deals.filter((d) => d.stage.id === stage.id);
  });
  return groups;
};

export const DealsKanbanBoard = ({ searchQuery = "", activeFilters }: DealsKanbanBoardProps) => {
  // ─── Internal State ──────────────────────────────────────────────────────────
  const [columns, setColumns] = useState<Record<string, Deal[]>>(() => groupDeals(initialDeals));
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null);

  // ─── Refs for Zero-Render tracking ──────────────────────────────────────────
  const activeIdRef = useRef<string | null>(null);
  const sourceColumnRef = useRef<string | null>(null);

  // ─── STABLE Sensors ──────────────────────────────────────────────────────────
  const sensorOptions = useMemo(() => ({ activationConstraint: { distance: 10 } }), []);
  const sensors = useSensors(
    useSensor(PointerSensor, sensorOptions),
    useSensor(KeyboardSensor)
  );

  const sortedStages = useMemo(() => [...stages].sort((a, b) => a.order - b.order), []);

  // ─── Drag Handlers ───────────────────────────────────────────────────────────
  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    const deal = active.data.current?.deal as Deal | undefined;

    if (deal) {
      activeIdRef.current = active.id as string;
      sourceColumnRef.current = deal.stage.id;
      
      // Atomic Trigger: Show overlay. This causes exactly ONE Board re-render.
      setActiveDeal(deal);
      // console.info("[Re-render] BOARD (Initial Start)");
    }
    document.body.style.cursor = "grabbing";
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    
    // Atomic Trigger: Hide overlay. This causes exactly ONE Board re-render.
    setActiveDeal(null);
    document.body.style.cursor = "";

    if (!over) {
      activeIdRef.current = null;
      sourceColumnRef.current = null;
      return;
    }

    const currentActiveId = active.id as string;
    const overId = over.id as string;
    const sourceId = sourceColumnRef.current;
    let destId = overId;

    if (over.data.current?.type === "Deal") {
      destId = over.data.current.deal.stage.id;
    }

    if (!sourceId || !destId) return;

    setColumns((prev) => {
      // 1. Same Column Move
      if (sourceId === destId) {
        const sourceList = [...prev[sourceId]];
        const activeIndex = sourceList.findIndex((d) => d.id === currentActiveId);
        const overIndex = sourceList.findIndex((d) => d.id === overId);
        if (activeIndex === -1) return prev;
        
        const [movedDeal] = sourceList.splice(activeIndex, 1);
        const finalIndex = overIndex === -1 ? sourceList.length : overIndex;
        sourceList.splice(finalIndex, 0, movedDeal);
        
        // console.info(`[Drop] Internal Move: ${sourceId}`);
        // console.info("[Re-render] BOARD (Atomic Drop Update)");
        return { ...prev, [sourceId]: sourceList };
      }

      // 2. Cross Column Move
      const sourceList = [...prev[sourceId]];
      const destList = [...prev[destId]];
      const activeIndex = sourceList.findIndex((d) => d.id === currentActiveId);
      if (activeIndex === -1) return prev;

      const [movedDeal] = sourceList.splice(activeIndex, 1);
      const overIndex = destList.findIndex((d) => d.id === overId);
      const finalIndex = overIndex === -1 ? destList.length : overIndex;
      
      const updatedDeal = { 
        ...movedDeal, 
        stage: stages.find(s => s.id === destId) || movedDeal.stage 
      };
      
      destList.splice(finalIndex, 0, updatedDeal);

      // console.info(`[Drop] Cross-Column: ${sourceId} -> ${destId}`);
      // console.info("[Re-render] BOARD (Atomic Drop Update)");

      return {
        ...prev,
        [sourceId]: sourceList,
        [destId]: destList,
      };
    });

    activeIdRef.current = null;
    sourceColumnRef.current = null;
  }, []);

  // ─── MEMOIZED Column List (The Firewall) ───────────────────────────────────
  // This memo block prevents any board re-render (from the overlay) 
  // from reaching the Column components. 
  const columnList = useMemo(() => (
    <div className="flex gap-6 h-full min-w-max px-2 pt-2">
      {sortedStages.map((stage) => (
        <DealsKanbanColumn
          key={stage.id}
          stage={stage}
          deals={columns[stage.id] ?? []}
          searchQuery={searchQuery}
          activeFilters={activeFilters}
        />
      ))}
    </div>
  ), [sortedStages, columns, searchQuery, activeFilters]);

  const dropAnimation = useMemo(
    () => ({
      sideEffects: defaultDropAnimationSideEffects({
        styles: { active: { opacity: "0.4" } },
      }),
    }),
    []
  );

  return (
    <DndContext
      id="deals-kanban-dnd"
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="relative w-full h-full overflow-x-auto overflow-y-hidden pb-5 mt-4 custom-scrollbar">
        {columnList}
      </div>

      <DragOverlay dropAnimation={dropAnimation}>
        {activeDeal ? (
          <div className="w-[300px] cursor-grabbing shadow-2xl scale-105 pointer-events-none ring-2 ring-blue-500/20 rounded-xl">
            <DealsCardContent deal={activeDeal} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};


DealsKanbanBoard.displayName = "DealsKanbanBoard";
