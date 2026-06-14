"use client";

import { DealsKanbanBoard } from "./DealsKanbanBoard";

interface DealsKanbanTabProps {
  searchQuery?: string;
  activeFilters?: {
    stage: string;
    priority: string;
    source: string;
    tag: string;
  };
}

export const DealsKanbanTab = ({ searchQuery, activeFilters }: DealsKanbanTabProps) => {
  return (
    <div className="h-full w-full">
      <DealsKanbanBoard searchQuery={searchQuery} activeFilters={activeFilters} />
    </div>
  );
};
