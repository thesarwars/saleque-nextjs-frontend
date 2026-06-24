"use client";

import { TasksKanbanBoard } from "./TasksKanbanBoard";
import type { TasksColumnFilters } from "./TasksKanbanColumn";

interface TasksKanbanTabProps {
  searchQuery?: string;
  activeFilters?: TasksColumnFilters;
}

export const TasksKanbanTab = ({ searchQuery, activeFilters }: TasksKanbanTabProps) => {
  return (
    <div className="h-full w-full">
      <TasksKanbanBoard searchQuery={searchQuery} activeFilters={activeFilters} />
    </div>
  );
};
