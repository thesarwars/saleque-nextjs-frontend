"use client";


import { DealsKanbanBoard } from "./DealsKanbanBoard";
// const DealsKanbanBoard = dynamic(
//   () => import("./DealsKanbanBoard").then((mod) => mod.DealsKanbanBoard),
//   { 
//     ssr: false,
//     loading: () => <div className="h-full w-full bg-muted/5 animate-pulse rounded-xl" /> 
//   }
// );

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
        <div className="h-full w-full ">
            <DealsKanbanBoard searchQuery={searchQuery} activeFilters={activeFilters} />
        </div>
    );
};