"use client";

import { TasksKanbanBoard } from "./TasksKanbanBoard";

interface TasksKanbanTabProps {
  searchQuery?: string;
  activeFilters?: {
    status: string;
    priority: string;
    assignee: string;
    filter: string;
  };
}

export const TasksKanbanTab = ({ searchQuery, activeFilters }: TasksKanbanTabProps) => {
    return (
        <div className="h-full w-full">
            <TasksKanbanBoard searchQuery={searchQuery} activeFilters={activeFilters} />
        </div>
    );
};
