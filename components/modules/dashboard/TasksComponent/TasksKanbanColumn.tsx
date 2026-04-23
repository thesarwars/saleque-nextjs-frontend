"use client";

import React, { memo, useMemo } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Task, TaskStage } from "./TasksDemoData";
import { TasksKanbanCard } from "./TasksKanbanCard";
import Plus from "@/public/assets/saleque-icons/Plus";
import { AddTaskModal } from "./AddTaskModal/AddTaskModal";


interface TasksKanbanColumnProps {
  stage: TaskStage;
  tasks: Task[];
  searchQuery: string;
  activeFilters?: {
    status: string;
    priority: string;
    assignee: string;
    filter: string;
  };
}

const TasksKanbanColumnContent = memo(({ stage, tasks, setNodeRef }: { stage: TaskStage; tasks: Task[]; setNodeRef: (element: HTMLElement | null) => void }) => {
  const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);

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
                  {tasks.length.toString().padStart(2, "0")}
                </span>
              </div>
            </div>

            <AddTaskModal defaultPriority={stage.name}>
              <button className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/10 rounded-lg transition-all">
                <Plus width={18} height={18} color="currentColor" />
              </button>
            </AddTaskModal>
          </div>
        </div>

        <div
          ref={setNodeRef}
          className="flex-1 flex flex-col gap-4 p-2 overflow-y-auto pb-10 custom-scrollbar"
        >
          <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <TasksKanbanCard key={task.id} task={task} />
            ))}
          </SortableContext>

          {tasks.length === 0 && (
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
  return prev.tasks === next.tasks && prev.stage.id === next.stage.id;
});

TasksKanbanColumnContent.displayName = "TasksKanbanColumnContent";

export const TasksKanbanColumn = memo(({ tasks, searchQuery, activeFilters, ...props }: TasksKanbanColumnProps) => {
  const { setNodeRef } = useDroppable({
    id: props.stage.id,
    data: { type: "Column", stage: props.stage },
  });

  const filteredTasks = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const result = tasks.filter((task) => {
      const matchSearch =
        !q ||
        task.name.toLowerCase().includes(q) ||
        task.description.toLowerCase().includes(q);
      
      const matchStatus = !activeFilters?.status || task.status.name === activeFilters.status;
      const matchPriority = !activeFilters?.priority || task.priority === activeFilters.priority;
      const matchAssignee = !activeFilters?.assignee || task.assignee.name === activeFilters.assignee;
      
      return matchSearch && matchStatus && matchPriority && matchAssignee;
    });

    if (!q && !activeFilters?.status && !activeFilters?.priority && !activeFilters?.assignee) return tasks;
    
    return result;
  }, [tasks, searchQuery, activeFilters]);

  return <TasksKanbanColumnContent {...props} tasks={filteredTasks} setNodeRef={setNodeRef} />;
}, (prev, next) => {
  return (
    prev.tasks === next.tasks &&
    prev.searchQuery === next.searchQuery &&
    prev.activeFilters === next.activeFilters &&
    prev.stage.id === next.stage.id
  );
});

TasksKanbanColumn.displayName = "TasksKanbanColumn";
